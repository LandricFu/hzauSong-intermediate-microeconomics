"""After --install-only, run this file from the extracted Windows package."""

import re
import subprocess

# Change income alone, price alone, both (non-integral quotient), then test two digits.
PURCHASES = [(100, 20), (140, 20), (100, 25), (79, 9), (300, 20)]

# /预算 arguments and independently worked out quantities, in command order.
BUDGETS = [
    ("100 20 10", "2.5", "5"),
    ("180 3 5", "30", "18"),
    ("240 3 5", "40", "24"),
    ("240 6 5", "20", "24"),
    ("240 6 10", "20", "12"),
    ("240 6 10 0.4", "16", "14.4"),
    ("100 3 5", "50/3", "10"),
]


def question(income, price):
    return (f"D01 收入{income}元，商品单价{price}元，只买这种商品，最多能买几件？"
            "请直接用阿拉伯数字和中文回答。")


def check_quantity(output, income, price):
    """--ask emits exactly one final reply. Require a complete, unambiguous count."""
    expected = income // price
    lines = [s.strip() for s in output.splitlines() if s.strip()]
    replies = [s for s in lines if s.startswith("助教 ›")]
    if len(replies) != 1 or replies[0] != lines[-1]:
        raise ValueError(f"D01 {income}/{price}: expected one final assistant line, got {replies!r}")
    match = re.fullmatch(
        r"助教 ›\s*(?:答案是|(?:最多)?(?:(?:可以|可|能)?(?:购买|买到|买))?)\s*"
        r"([0-9]+|[零一二三四五六七八九十]+)\s*件[。！.!]?", replies[0]
    )
    allowed = {str(expected)}
    # The short-answer cases also allow conventional Chinese counts through 99.
    digits = "零一二三四五六七八九"
    if 0 <= expected < 10:
        allowed.add(digits[expected])
    elif 10 <= expected < 100:
        tens, ones = divmod(expected, 10)
        allowed.add((digits[tens] if tens > 1 else "") + "十" + (digits[ones] if ones else ""))
    if not match or match[1] not in allowed:
        raise ValueError(f"D01 {income}/{price}: expected {expected} 件, got {replies[0]!r}")


def check_budgets(output):
    # A matching tuple in an explanation or another turn cannot satisfy this check.
    lines = output.splitlines()
    starts = [i for i, s in enumerate(lines) if s.removeprefix("你 › ").startswith("程序验算 · ")]
    if len(starts) != len(BUDGETS):
        raise ValueError(f"Expected {len(BUDGETS)} budget commands, got {len(starts)}")
    for start, (args, x, y) in zip(starts, BUDGETS):
        m, p, q, *weight = args.split()
        alpha = weight[0] if weight else "0.5"
        expected = [f"最优消费束 (x, y) = ({x}, {y})。",
                    f"预算回代 {p} × ({x}) + {q} × ({y}) = {m} 元。"]
        actual = lines[start+1:start+4:2]
        if not lines[start].endswith(f"α={alpha}。") or actual != expected:
            raise ValueError(f"/预算 {args}: expected α={alpha}, {expected!r}, got {lines[start:start+4]!r}")


def offline(*args, commands=None):
    result = subprocess.run(
        [r".\CourseMind.cmd", "--offline", *args],
        input=commands, encoding="utf-8", stdout=subprocess.PIPE,
    )
    print(result.stdout, flush=True)
    result.check_returncode()
    if "LoRA 48/48 · scale=1 · CPU" not in result.stdout:
        raise ValueError("Missing active LoRA on this launch")
    return result.stdout


def main():
    commands = [
        "/模型", "/查 替代效应", "D03 请用一句中文说明为什么内点最优要求每元边际效用相等。",
        "/来源", "如果不相等呢？请用一句中文解释。",
        *("/预算 " + args for args, _, _ in BUDGETS), "/清空", "/来源", "/退出",
    ]
    output = offline(commands="\n".join(commands) + "\n")
    for marker in ("notes/03-demand.md#d03", "S02", "已清空本轮对话", "当前未选中讲义"):
        if marker not in output:
            raise ValueError(f"Missing {marker!r} in multi-turn output")
    if len(re.findall(r"^助教 › [^\r\n]*[\u4e00-\u9fff]", output, re.M)) < 2:
        raise ValueError("Expected two Chinese answers")
    check_budgets(output)
    print(f"PASS {len(BUDGETS)} budget commands and substitutions")
    for income, price in PURCHASES:
        prompt = question(income, price)
        print(prompt, flush=True)
        cold = offline("--ask", prompt)
        if "参考讲义 D01 预算约束" not in cold:
            raise ValueError("Missing D01 on offline restart")
        check_quantity(cold, income, price)
        print(f"PASS D01 floor({income}/{price}) = {income // price} whole items")


if __name__ == "__main__":
    main()
