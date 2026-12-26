# vm2api quota · 2.x

Claude 新对话可选「周额度进度」，按有效周限额减去已用比例，再除以剩余时间比例排序。窗口未开启时按完整一周计算。公开页 `/check` 只输出匿名卡片。

推送 `dev` 时从该提交构建 `VERSION` 对应的正式版。定时任务每六小时获取官方最新 2.x 正式版本，在临时工作树合并该版本，再构建 amd64 镜像。若有冲突，日志会列出冲突文件，需先在 `dev` 合并解决再发布。手动运行时可关闭 Publish 进行试构建。

2.x 需要 PostgreSQL 和 Redis。仍在使用 SQLite 的部署必须先独立备份和迁移数据库，不可直接换镜像。迁移后在 amd64 Compose 主机执行 `bash deploy/upgrade-quota.sh check` 查看标签，使用 `sudo bash deploy/upgrade-quota.sh upgrade` 更新。
