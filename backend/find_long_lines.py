with open('main.py', 'r') as f:
    lines = f.readlines()

for i, line in enumerate(lines, 1):
    if len(line.rstrip()) > 79:
        print(f'{i}:{len(line.rstrip())}:{line.rstrip()}')
