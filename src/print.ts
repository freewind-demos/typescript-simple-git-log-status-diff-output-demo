// 终端分隔线，方便肉眼区分不同 API 的输出块
const divider = (title: string) => {
  const line = '─'.repeat(60);
  console.log(`\n${line}\n${title}\n${line}`);
};

// 把任意值格式化成可读的 JSON 文本
export const printJson = (title: string, value: unknown) => {
  divider(title);
  console.log(JSON.stringify(value, null, 2));
};

// diff() 返回的是纯字符串，不是对象，单独打印
export const printText = (title: string, text: string) => {
  divider(title);
  console.log(text.length > 0 ? text : '(空字符串)');
};
