import os
src = open(r'E:\小说ai助手\novel-ai-assistant\src\pages\CreatePage.tsx', 'r', encoding='utf-8').read()

# Fix line 6 - it has broken import with \n inserted
lines = src.split('\n')
if 'ProgressModal' in lines[5] and '\\nimport' in lines[5]:
    lines[5] = lines[5].replace('\\nimport', '\nimport').replace('"\\n' , '"\n')
    src = '\n'.join(lines)

# Also fix if \\n appears elsewhere
src = src.replace('\\n', '\n')

open(r'E:\小说ai助手\novel-ai-assistant\src\pages\CreatePage.tsx', 'w', encoding='utf-8').write(src)
print('Fixed')
