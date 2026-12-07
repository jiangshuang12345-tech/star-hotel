# 星宿民宿房态及退房保洁管理系统

面向单店民宿的一期可上线系统。前台录入美团订单，系统自动汇总当日入住/退房；退房后生成保洁任务，商家通过手机实时接单、完成或上报异常。

## 已实现

- 前台/商家双角色登录与后端权限校验
- 今日工作台、房态看板、订单管理、打扫任务、消息中心、系统设置
- 订单时间冲突、重复订单号、入住前房态校验
- 入住、退房和房间状态自动流转
- 退房自动生成保洁任务，并识别当日连住紧急任务
- 在住打扫任务与退房打扫任务的不同完成逻辑
- Excel 模板下载和批量导入
- 系统内消息、未读状态、浏览器通知授权入口
- 2 小时内入住但未完成清洁的定时风险提醒
- 图片附件 API、操作审计日志、可配置提醒参数
- 响应式手机端、PWA、Docker Compose 部署

## 一键部署

要求：一台安装了 Docker 与 Docker Compose 的 Linux 服务器，开放 80 端口。

```bash
cp .env.example .env
# 修改 .env 中的数据库密码和 JWT_SECRET
docker compose up -d --build
docker compose exec api npm run db:seed
```

浏览器打开服务器 IP。首次部署的演示账号：

- 前台：`frontdesk`
- 商家：`owner`
- 初始密码：`StarHotel@2026`

正式使用前务必修改初始密码、数据库密码和 `JWT_SECRET`。建议在 Nginx/云负载均衡层配置 HTTPS。

## 本地开发

1. 准备 MySQL 8，并创建数据库 `star_hotel`。
2. 复制 `.env.example` 为 `.env`，把 `DATABASE_URL` 中的主机改为 `localhost`。
3. 执行：

```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

- Web：http://localhost:5173
- API：http://localhost:3000/api/health

## Excel 导入

在“订单管理”下载标准模板，保持表头不变后上传。系统逐行校验房间号、订单号和时间冲突，返回成功/失败数量。建议每次导入前保留原始文件。

## 数据备份与恢复

备份：

```bash
docker compose exec -T db mysqldump -uroot -pchange_root_me star_hotel > star_hotel_backup.sql
```

恢复：

```bash
docker compose exec -T db mysql -uroot -pchange_root_me star_hotel < star_hotel_backup.sql
```

请把命令中的密码替换为实际密码。生产环境建议每天自动备份，并把备份同步到另一台机器或对象存储。

## 状态流转

- 预订 → 办理入住 → 入住中
- 入住中 → 办理退房 → 待打扫 → 打扫中 → 空闲干净/今日待入住
- 入住中 → 住客申请打扫 → 打扫中 → 入住中
- 任意保洁任务 → 上报异常 → 房间异常，阻止下一位住客入住

## 生产上线清单

- 修改全部初始密钥和账号密码
- 配置 HTTPS 与域名
- 设置服务器时区为 `Asia/Shanghai`
- 验证每日数据库备份
- 在手机浏览器允许通知并添加到主屏幕
- 使用真实房号替换种子数据中的 12 个示例房间
- 使用前台、商家账号分别完成一次“录单—入住—退房—打扫”验收

## 后续扩展

项目已将订单来源、外部订单号、消息、附件和设置独立建模，可在后续增加美团订单同步、微信/短信通知、对象存储和智能门锁，不影响一期核心流程。
