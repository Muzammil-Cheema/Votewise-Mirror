def log(symbol: str, message: str, new_line=False):
    """
    Simple logger that prints [symbol] message with color based on the symbol.

    Args:
        symbol: Single character to display in brackets (e.g., '>', '+', '-', '!')
        message: Message to display

    Symbol color mapping:
        '>' - blue (info)
        '+' - green (success)
        '-' - red (error)
        '!' - yellow (warning)
        '?' - cyan (debug)
        'X' - magenta (critical)
    """
    COLORS = {
        'red': '\033[31m',
        'green': '\033[32m',
        'yellow': '\033[33m',
        'blue': '\033[34m',
        'magenta': '\033[35m',
        'cyan': '\033[36m',
        'reset': '\033[0m'
    }

    SYMBOL_COLORS = {
        '>': 'blue',
        '+': 'green',
        '-': 'red',
        '!': 'yellow',
        '?': 'cyan',
        'X': 'magenta'
    }

    if new_line:
        print()
    color = SYMBOL_COLORS.get(symbol)
    if color:
        colored_symbol = f"{COLORS[color]}[{symbol}]{COLORS['reset']}"
        print(f"{colored_symbol} {message}")
    else:
        print(f"[{symbol}] {message}")
