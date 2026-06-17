# LangChain 进阶


## cli 集成


std输入

```ts

import readline from 'node:readline/promises'
import { stdin as input,stdout as output } from "node:process";

const rl = readline.createInterface({input,output})

const question = await rl.question("you:")

```

std 输出

```ts
process.stdout.write("\n助手：");
```


流失输出

```ts
const streams = await answerChain.stream({
	context: context,
	history: historyText,
	question: question,
});
for await (const chunk of streams) {
	answer += chunk;
	process.stdout.write(chunk);
}

```


参数解析工具 commander

```shell
npm install commander
npm install --save-dev @types/commander
```

```ts
#!/usr/bin/env node

const { program } = require('commander');

// 设置版本和描述
program
  .version('1.0.0')
  .description('一个示例 CLI 工具');

// ========== 全局选项 ==========
program
  .option('-d, --debug', '开启调试模式')
  .option('-e, --env <type>', '环境变量', 'development');

// ========== 命令：greet ==========
program
  .command('greet <name>')          // 必填参数
  .description('打招呼')
  .option('-t, --title <title>', '称呼', 'Mr.')  // 带默认值
  .action((name, options) => {
    const debug = program.opts().debug;
    const env = program.opts().env;
    
    if (debug) console.log('调试模式开启');
    console.log(`环境: ${env}`);
    console.log(`${options.title} ${name}，你好！`);
  });

// ========== 命令：serve ==========
program
  .command('serve')
  .description('启动服务器')
  .option('-p, --port <number>', '端口号', parseInt, 3000)  // 自定义解析
  .option('--https', '启用 HTTPS')
  .action((options) => {
    console.log(`服务器启动在端口 ${options.port}`);
    if (options.https) console.log('已启用 HTTPS');
  });

// ========== 子命令（嵌套） ==========
const db = program
  .command('db')
  .description('数据库操作');

db.command('migrate')
  .description('运行迁移')
  .option('-s, --step <number>', '迁移步数', parseInt, 1)
  .action((options) => {
    console.log(`执行数据库迁移，步数: ${options.step}`);
  });

db.command('seed')
  .description('填充种子数据')
  .action(() => {
    console.log('种子数据填充完成');
  });

// ========== 可变参数 ==========
program
  .command('pack <files...>')
  .description('打包文件')
  .action((files) => {
    console.log('待打包文件:', files.join(', '));
  });

// ========== 处理未知命令 ==========
program.on('command:*', () => {
  console.error('未知命令: %s', program.args.join(' '));
  console.log('请使用 --help 查看可用命令');
  process.exit(1);
});

// ========== 解析参数 ==========
program.parse(process.argv);

// 如果没有提供命令，显示帮助
if (!process.argv.slice(2).length) {
  program.outputHelp();
}

```