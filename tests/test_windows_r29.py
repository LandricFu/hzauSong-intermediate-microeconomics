"""Run python -B -X utf8 tests/test_windows_r29.py from the directory with both ZIPs."""

import contextlib
from fractions import Fraction
import hashlib
import io
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
from zipfile import ZipFile

import windows_r29 as gate


def load_student(size):
    """Load the released code without starting its Windows installer or model."""
    name = f"CourseMind-{size}B-Windows-x64-v1.2.0"
    archive = Path(name + ".zip")
    checksum = hashlib.sha256(archive.read_bytes()).hexdigest()
    if f"{checksum}  {archive}" not in Path("SHA256SUMS-Windows.txt").read_text().splitlines():
        raise ValueError(f"SHA256 mismatch for {archive}")
    with tempfile.TemporaryDirectory() as tmp, ZipFile(archive) as z:
        for file in ("student.py", "guide.txt", "lessons.json", "manifest.json"):
            (Path(tmp) / file).write_bytes(z.read(f"{name}/{file}"))
        # msvcrt is only needed by start() for the Windows process lock.
        modules = {} if os.name == "nt" else {"msvcrt": Mock()}
        with patch.dict(sys.modules, modules), patch.dict(
            os.environ, CMHOME=tmp, SystemRoot=os.environ.get("SystemRoot", tmp)
        ):
            return SimpleNamespace(**runpy.run_path(str(Path(tmp) / "student.py")))


class AnswerTests(unittest.TestCase):
    def test_complete_counts(self):
        for reply in ("最多能买 5 件。", "最多能买5件。", "五件", "最多可以购买五件！"):
            with self.subTest(reply=reply):
                gate.check_quantity(f"助教生成中…\r\n助教 › {reply}\r\n", 100, 20)
        for m, p, answer in [(140, 20, "7"), (100, 25, "四"), (79, 9, "8"),
                             (300, 20, "15"), (300, 20, "十五"), (19, 20, "零")]:
            with self.subTest(income=m, price=p):
                gate.check_quantity(f"助教 › {answer}件。", m, p)
                with self.assertRaises(ValueError):
                    gate.check_quantity("助教 › 5件。", m, p)

    def test_budget_fixtures_spend_the_correct_shares(self):
        for args, x, y in gate.BUDGETS:
            with self.subTest(args=args):
                m, p, q, *weight = map(Fraction, args.split())
                alpha = weight[0] if weight else Fraction(1, 2)
                self.assertEqual(p * Fraction(x), alpha * m)
                self.assertEqual(q * Fraction(y), (1 - alpha) * m)

    def test_wrong_or_ambiguous_answers(self):
        for reply in ("10件。", "最多能买15件。", "十五件", "50件", "五十件", "55件", "0.5件", "05件",
                      "5.5件", "5.0件", "五点五件", "-5件", "负五件", "5元", "5", "5件半",
                      "不是5件", "5件或15件", "最多5件，实际4件。", "单价5元，能买4件。"):
            with self.subTest(reply=reply), self.assertRaises(ValueError):
                gate.check_quantity("助教 › " + reply, 100, 20)

    def test_no_credit_from_other_lines(self):
        for text in ("", "你 › 5件。", "助教 › ", "讲义示例5件\n助教 › 4件。",
                     "助教 › 4件。\n耗时5秒", "助教 › 4件。\n助教 › 5件。",
                     "助教 › 5件。\n修正为15件。", "助教 › 5件。\n助教 › 15件。"):
            with self.subTest(text=text), self.assertRaises(ValueError):
                gate.check_quantity(text, 100, 20)

    def test_every_launch_requires_success_and_lora(self):
        for status, text, error in [(1, "LoRA 48/48 · scale=1 · CPU", subprocess.CalledProcessError),
                                    (0, "LoRA 48/48 · scale=0 · CPU", ValueError)]:
            result = subprocess.CompletedProcess([], status, stdout=text + "\n助教 › 5件。")
            with patch.object(subprocess, "run", return_value=result), contextlib.redirect_stdout(io.StringIO()):
                with self.assertRaises(error):
                    gate.offline("--ask", gate.question(100, 20))


class PackageChecks:
    @classmethod
    def setUpClass(cls):
        cls.student = load_student(cls.size)

    def capture(self, query):
        engine = Mock()
        engine.call.return_value = {"choices": [{"message": {"content": "仅捕获提示词"}}]}
        with contextlib.redirect_stdout(io.StringIO()):
            self.student.interactive(SimpleNamespace(ask=query), engine)
        engine.call.assert_called_once()
        path, data = engine.call.call_args.args
        self.assertEqual(path, "/v1/chat/completions")
        self.assertEqual(data["lora"], [{"id": 0, "scale": 1}])
        system, user = data["messages"]
        self.assertEqual(user, {"role": "user", "content": query})
        self.assertEqual(system["role"], "system")
        return system["content"]

    def test_keep_derivation_exclude_worked_examples(self):
        for code, example, query in [
            ("D01", "100 / 10 = 10", gate.question(100, 20)),
            ("D03", "(5, 5)", "D03 为什么要比较每元边际效用？"),
        ]:
            with self.subTest(code=code):
                note = self.student.NOTES[code]
                before, marker, after = note["text"].partition("### 动手试一试")
                self.assertIn(example, after)
                intro = self.capture(query)
                self.assertIn("公开讲义 " + code, intro)
                self.assertIn("### 推导", intro)
                formula = r"x_{1,\max}=\frac m{p_1}" if code == "D01" else r"\frac{MU_1}{p_1}=\frac{MU_2}{p_2}"
                self.assertIn(formula, intro)
                self.assertNotIn(marker, intro)
                self.assertNotIn(example, intro)
                # Put a conflicting example *inside* the 1450-character window.
                # D03's actual example already falls outside it.
                short = before[:1000] + "\n" + marker + "\n收入 93871 元，只能买 421 件。"
                with patch.dict(note, text=short):
                    changed = self.capture(query)
                self.assertNotIn("93871", changed)
                self.assertNotIn("421", changed)

    def test_changed_questions_keep_student_inputs(self):
        original = self.capture(gate.question(100, 20))
        self.assertIn("收入除以", original)
        self.assertIn("向下取整", original)
        for m, p in gate.PURCHASES:
            with self.subTest(income=m, price=p):
                query = gate.question(m, p)
                self.assertIn(f"收入{m}元，商品单价{p}元", query)
                self.assertEqual(self.capture(query), original)

    def run_commands(self, commands):
        engine = Mock()
        engine.call.side_effect = AssertionError("Budget command reached the model")
        out = io.StringIO()
        stdin = io.StringIO("\n".join([*commands, "/退出"]) + "\n")
        with patch("sys.stdin", stdin), contextlib.redirect_stdout(out):
            self.student.interactive(SimpleNamespace(ask=None), engine)
        return out.getvalue()

    def test_budget_changes_and_wrong_results(self):
        out = self.run_commands(["/预算 " + args for args, _, _ in gate.BUDGETS])
        gate.check_budgets(out)
        for bad in (out.replace("(2.5, 5)", "(5, 5)"), out.replace("(40, 24)", "(30, 18)"),
                    out.replace("= 240 元。", "= 180 元。"), out.replace("α=0.4", "α=0.5"),
                    out.replace("程序验算 · ", "讲义示例 · "), out + out):
            with self.assertRaises(ValueError):
                gate.check_budgets(bad)

    def test_followups_preserve_alpha_and_update_one_price(self):
        out = self.run_commands(["/预算 100 20 10 0.4", "第一种价格改为10", "第二种单价改为20"])
        self.assertEqual([s for s in out.splitlines() if s.startswith("最优消费束")], [
            "最优消费束 (x, y) = (2, 6)。", "最优消费束 (x, y) = (4, 6)。", "最优消费束 (x, y) = (4, 3)。"
        ])

    def test_clear_removes_old_prices_and_notes(self):
        engine = Mock()
        engine.call.return_value = {"choices": [{"message": {"content": "请补充参数"}}]}
        followup = "第一种价格改为10"
        commands = ["/预算 100 20 10", "/清空", followup, "/退出"]
        with patch("builtins.input", side_effect=commands), contextlib.redirect_stdout(io.StringIO()):
            self.student.interactive(SimpleNamespace(ask=None), engine)
        engine.call.assert_called_once()
        intro, user = engine.call.call_args.args[1]["messages"]
        self.assertNotIn("公开讲义 D03", intro["content"])
        self.assertEqual(user, {"role": "user", "content": followup})

    def test_invalid_budgets(self):
        invalid = ["0 2 1", "100 0 1", "100 1 -1", "100 1 2 0", "100 1 2 1", "100 1"]
        out = self.run_commands(["/预算 " + args for args in invalid])
        self.assertNotIn("最优消费束", out)
        self.assertEqual(out.count("示例 /预算"), len(invalid))


class Test4B(PackageChecks, unittest.TestCase):
    size = 4


class Test8B(PackageChecks, unittest.TestCase):
    size = 8


if __name__ == "__main__":
    unittest.main(verbosity=2)
