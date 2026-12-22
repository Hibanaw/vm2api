# vm2api quota · 2.x

`dev` 合入官方 v2.0.244。Claude 新对话可选「周额度进度」，按有效周限额减去已用比例，再除以剩余时间比例排序。窗口未开启时按完整一周计算。公开页 `/check` 只输出匿名卡片。

推送 `dev` 时构建仓库 VERSION 对应的正式版。定时任务每六小时获取官方最新 2.x 正式版本，使用三方合并应用 Rust、前端和升级脚本的差异，调用官方 Dockerfile 构建 amd64 镜像。冲突会阻止发布。手动运行时可关闭 Publish 进行试构建。合并新的官方基线时同步调整工作流里的 base。

2.x 需要 PostgreSQL 和 Redis。仍在使用 SQLite 的部署必须先独立备份和迁移数据库，不可直接换镜像。迁移后在 amd64 Compose 主机执行 `bash deploy/upgrade-quota.sh check` 查看标签，使用 `sudo bash deploy/upgrade-quota.sh upgrade` 更新。
