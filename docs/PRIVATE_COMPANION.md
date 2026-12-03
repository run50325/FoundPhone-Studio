# 私人陪伴模式

使用 Node.js 22，执行 npm ci、npm run story:validate、npm run story:test、npm run build、npm run preview。打开预览地址并添加 ?companion=1。普通入口保持原功能。

在 KakaoTalk 设置中输入虚构角色姓名、人物档案、近期剧情摘要及 DeepSeek API Key，并明确同意发送上下文。密钥仅保存在组件内存；退出聊天需重新输入。角色资料、聊天和试用时间保存在当前浏览器 localStorage，可导入导出，不写入 GitHub。导出的 JSON 未加密，请自行保管。DeepSeek 请求可能受浏览器 CORS 限制；生产环境建议使用自有安全后端。时间锁使用北京时间 22:00 至次日 01:00，额外一次五分钟试用；本地时间锁不是安全边界。

Instagram 和 Spotify 的陪伴模式支持选择本地视频与音频文件，不上传媒体；离开页面后需要重新选择。视频为模拟通话，不连接摄像头或真实社交服务。原模式仍可使用。

本分支未包含私人角色档案或原始聊天，不自动同步 ChatGPT 对话。公开部署前应运行项目全部检查；当前未验证构建、跨域接口及真机行为。
