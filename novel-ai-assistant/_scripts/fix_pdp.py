src = open(r'E:\小说ai助手\novel-ai-assistant\src\pages\ProjectDetailPage.tsx', 'r', encoding='utf-8').read()
# Fix \n that should be real newlines
src = src.replace('\\n', '\n')
open(r'E:\小说ai助手\novel-ai-assistant\src\pages\ProjectDetailPage.tsx', 'w', encoding='utf-8').write(src)
print('Fixed')
