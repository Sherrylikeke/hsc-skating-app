# HSC 项目 Note

这是项目负责人的持续维护记录，不属于会员网页内容。后续会话先读取本文件与 AGENTS.md，在完成实质修改或验收后更新；不自动轮询、不新增定时任务。下列运行数据是查询快照，不是实时监控。

## 2026-11-30 Paris 临时名单与教练目录

- 生产日历最近成功时间为 `2026-12-01T01:57:37Z`，即 11 月 30 日 20:57 多伦多时间。逐场快照可见多轮近小时检查，部分其他赛事文件仍有解析错误；本轮保留原小时自动化。
- Paris 的 11 月 20 日官方临时名单把类别独立放在左列标题行，原解析凭 `By Category` 标题误认成四列。现区分标题行和四列表，支持年龄在前和双人舞组别，并保留跨页及缺类别校验。V62 生产于 `2026-12-01T02:24:13Z` 核对 18 页、795 条报名、22 位关联选手、5 个补建档案，用户指定选手已关联 STAR 4 女子 U13。官方赛程尚未公布，Upcoming 先显示比赛。
- 共用教练下拉新增 Alex Brown、Carrie Hornby，正式域名的注册教练选项接口确认各出现一次。GitHub main 分别提交 `b681c0c` 和 `fe42935`。V62 Sites 源码 `0c0cae4c90579a1f6dec1cc82e723ba74b6eec8f`，部署 `appgdep_6b0e2f9608508191a30db11e2245f647` 成功。TypeScript、23 项回归、真实 Paris PDF 复核及生产构建均通过。

## 2026-11-27 Niagara 出场顺序

- 官网的 83 份出场 PDF 在每轮最多 4 份的导入上限下积压。STAR 1、STAR 2 的 PDF 还标有 Free Program，赛程只写级别，已导入的出场顺序也因此未能匹配。修复低级别单人组别的项目对应关系，并用 Niagara 赛程覆盖 STAR 1 和 STAR 2 的出场号回归。继续按官方组别时间展示，普通 STAR 1/2 不推算个人出场分钟。
- GitHub 修复 `64c5d7d51c723f740007397550b4859e8a84324f` 已推送 main。V61 已部署至现有站点，Sites 源码 `386445d9ec845013a0f432f653664fd5b1f1dad3`，部署 `appgdep_6b09b3507770819182059d1dbd3e422b`。TypeScript、23 个 Sites 回归套件、真实官网赛程和三份出场 PDF 的匹配验证、生产构建均通过。
- 生产 Niagara 于 `2026-11-27T16:45:26Z` 定向同步验证，579 条报名、74 个组别时段，24 位已关联选手均有官方出场号。83 份出场 PDF 已验证 80 份，另 3 份仍待核对。

## 2026-11-25 教练页赛程类型筛选

- 赛事选择旁可以切换全部、比赛或练习。类型条件与赛事、教练和日期叠加，日表、数量、CSV 使用同一结果。返回教练页恢复当前筛选，重置可恢复全部。窄屏加宽时间列并允许标签换行，详情按钮保留 44 像素的可点击区域。
- V60 已发布。Sites 源码 `b67f036df7cd659f15bc28c645be2bc22f167b40`，部署 `appgdep_6b074a93c50881919a6f153342ca94ac`。正式域名的教练页 JavaScript 和 CSS 与已验证构建的 SHA-256 一致。TypeScript、23 个回归套件、中英文 320、390、820 像素 Chromium 验证及 Galaxy S24 横竖屏体验均通过。

## 2026-11-25 Wasaga Beach 出场和练习时间

- Skate Ontario 的报名名单与 11 月 23 日赛程已经进入生产同步。出场接口把 Juvenile 和 Pre-Juvenile 的男女组别放在分类标签，PDF 的 Pre-Novice Championship 分段省略了 Short。导入和匹配补上这两种格式，并按同日、同项目的官方出场编号匹配练习范围。短节目编号不能用于自由滑练习或比赛。
- 教练日表在时间列标注比赛或练习。官方个人时刻与基于完整出场顺序、热身组及官方分段计算的预计开滑分别显示。只有 PDF 的时间和官网项目能够确认时才标为确定；第 3 页源文件仍有倒序时间待官方核对。逐场同步摘要现在包含出场来源、练习时段和已有估算，继续使用原小时任务。
- V59 发布于现有自定义域名。Sites 源码 `449260b428c9de232ffc7945470cb58ab4f39973`，部署 `appgdep_6b0729c902d4819185095ea000008856`。生产构建、TypeScript 和发布工作树的 23 个回归套件通过。
- 生产 Wasaga 同步于 `2026-11-25T18:33:54Z` 核对 302 条报名，关联 15 位选手，读到 208 条出场信息。确认 16 项比赛和 7 项练习，11 项比赛有预计上场时间。个别自由滑编号仍未发布。已核对 Carson 的 12 月 3 日练习 18:35–18:55、比赛时段 21:00–22:00、预计 21:40 上场，均为比赛当地时间。

## 2026-11-23 ICE 蓝色运动风门户本地预览

- 用户选定第一轮第 1 张 [ICE](portal-design/01-ice.png)。在现有 `/portal` 应用加入蓝色页头、斜切原合照、响应式导航和共享内页样式。保留原 Logo、文案、栏目链接、课程筛选及报名购物车操作。
- [本地预览](http://127.0.0.1:5173/portal)使用隔离 D1 和 R2，运行方式见 [评审说明](portal-v1-review.zh-CN.md)。Sites 构建、TypeScript、16 项门户回归、31 个原入口、Chromium／WebKit 的 30 个页面渲染及原有流程通过。另核对 20 组首页宽度和报名登录返回、选手选择及购物车，见 [设计验收](../design-qa.md)。
- 2026-11-23 通过 Sites 只读查询确认现有项目为 active、最新版本 V58。本次仅供本地评审，未部署。下一步等待视觉反馈，真实收款与财务迁移继续待决。

## 2026-11-23 比赛日成绩更新与官方名单补录

- 现有小时任务优先核对当天比赛及最近完赛赛事的官方成绩。成绩首次刊登或名次、总分、退赛状态更正时，为受影响的 My Skaters 写入铃铛提醒。已有成绩在源文件暂不可用时保留。每场每轮最多 12 份文件。
- 网页工作区入口显示 Home / 首页。主页的近期收录记录按各账号的 My Skaters 筛选后取最新六条，管理员同样使用这个范围。
- 已验证的官方报名名单识别 Hamilton SC、Hamilton S.C. 和 Hamilton Skating Club。姓名与俱乐部信息明确且没有同名冲突的缺档选手自动建档。现有档案改名后会用已保存名单重新匹配。
- Niagara 在生产端核对全部 83 份报名 PDF，关联 24 位现有选手，新增档案 0 人。已验证改名后可恢复 STAR 1 第 5 组的确定时段。
- V58 于 `2026-11-23T20:03:16.240646Z` 发布。Sites 源码 `933321daa22debd13b72bc10e2702148384cb58a`，部署 `appgdep_6b049bfb6034819190f12ea65979cd56`。TypeScript、生产构建及 29 项自动测试通过。Chromium 以 1024 px 管理员和 390 px 家长夹具验证 Home、己方近期记录、成绩铃铛及标记已读。

## 2026-11-23 正式分组与近期成绩同步

- Stratford 已发布正式 HTML 名单。线上读取 929 条，但名单拼写 `Grp` 未被组号解析识别，导致公布组别后仍合并多个候选时段。统一识别 `Group` 与 `Grp`。Wasaga 官网现有两份均为 11 月 20 日的 Interim 名单，当前链接已验证 305 条、关联 15 条；解析支持这份三列名单和赛程内没有括号的出场编号范围，并在同场同时设 Championship 和 Sectional Series 时保留分项区别。只有名单与赛程足以确认时才展示确定时段。
- Keswick 完赛后被原未来赛事轮换排除，历史资料此前仅从种子载入。原小时任务现独立轮换一场最近 7 天的赛事，每轮最多核对 12 份官方总成绩表，已核对赛事间隔较长重新检查，读取或匹配失败保留已有成绩，明细和赛事档案从持久存储读取。线上多批补录截至 `2026-11-23T19:04:13Z` 已核对 57/61 份并写入 17 条历史记录。四份 Special Olympics Level 3/4 官方链接返回无效 PDF，仍待源站修复。
- V57 于 `2026-11-23T19:00:42Z` 发布成功，Sites 源码 `2d269dfb9a499843c6994f269efc28295ed923a9`，部署 `appgdep_6b048d51cf60819198e930f024653f42`。上线后成功核对 Stratford 929 条报名及 86 个时段，STAR 7 女子 U12 的两个官方组别均显示确定时间。Wasaga 补入 305 条 Interim 报名，关联 15 位选手，已确认 3 个相关比赛时段。原小时任务继续使用。
- 修复窄桌面左侧菜单重复文字及个人页赛程列溢出。CI 增加 820、1024、1280 px 的管理员中英文几何断言，覆盖菜单标签、个人赛程列和页面宽度。上述六组在实际 V57 构建产物上通过，TypeScript、生产构建和 28 项 Web 回归亦通过。

## 2026-11-22 修复 main 手机浏览器回归

- [失败检查 45066548003](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/45066548003) 的两组手机矩阵均在选择名单末位选手后等待旧版姓名标题超时。更新交互检查，验证选手姓名出现在选择器、无赛程时出现提示且赛事卡片为零；从选手档案和观赛页返回个人赛程时均核对两场比赛的标题与顺序。
- 本地生产构建通过。使用隔离测试数据验证了 iPhone 17 Pro（WebKit）和 Galaxy S24（Chromium）的中英文横竖屏选手切换、两种语言的观赛返回，以及 Chromium 390 px 家庭赛程。完整矩阵结果见本次提交对应的 [Web regression](https://github.com/Sherrylikeke/hsc-skating-app/actions/workflows/web-regression.yml?query=branch%3Amain)。本次只修改测试及交接，核对原 Sites 项目为 active、最新版本 V56，未触发生产部署。

## 2026-11-22 门户设计稿归档

- 两轮共七张原始 PNG 归档到 `docs/portal-design/`。逐张校验归档前后的 SHA-256，核对 [视觉方案](portal-visual-design.zh-CN.md) 的七个链接。归档提交以原 GitHub `origin/main` 最新版本为基线，仅包含设计资料与本记录。视觉方向待选。本轮未查询线上状态或执行部署。

## 2026-11-20 Upcoming 按比赛排列

- Mine 按比赛开始日期从近到远排列，每场一块，显示同场各选手的正式时段、预计时间范围和未排时段的报名记录。选手筛选与已结束赛程继续可用。Home 保留按比赛日期排列的报名提醒。Home 和 Mine 的比赛名称统一使用 1.5 rem 粗体，可在窄屏换行。赛事分组、日期排序、无赛程报名以及单人和全队筛选均已通过数据回归。
- 回归中修正了 Stratford 更新遗留的固定旧解析器版本断言，单独复跑会员检查 32 组通过，其余 26 个 Web 回归文件通过。浏览器已实测 320 px 上的赛事标题、日期排序、同场选手的时段和明细，Chromium 铃铛回归通过。完整浏览器回归遇到本机预览的 Worker 错误和 WebKit 重载超时。
- Sites V56 于 `2026-11-20T19:53:25Z` 发布成功，源码 `79d77efad3367021bd256268ed1d48a76b45fd4d`，部署 `appgdep_6b00a52e1d3c8191a69e5fef39980a6e`。从 V55 应用铃铛和 Upcoming 改动，TypeScript 和 Sites 生产构建通过，原自定义域名与应用登录入口继续使用。

## 2026-11-20 铃铛已读清理

- Mark read 删除当前账号的铃铛通知，旧版已读通知在该账号下次加载时清理。关联的通知中心赛程记录标记为已读，官方赛程、来源及变更记录继续供原功能使用。隔离数据库已验证跨账号隔离、物理删除、投递重试防重及新修订到达。

## 2026-11-20 Stratford 临时名单补录

- Skate Ontario 在赛事页发布 11 月 20 日赛程时撤下 10 月 27 日临时名单链接。媒体目录保存的同季官方 PDF 仍可读取。本地实际验证 25 页、932 条。支持 Provincial 临时名单的类别、续页和 NQ，Interim PDF 上限为 40 页，其他 PDF 仍按原上限。识别赛程里的 `THUSDAY` 日期标题并保留无法验证的时段警告。
- 仅为 `SO-325466` 的 2026-12-17 Stratford 使用已核对的补录链接。日历保留每场已发现的 Interim 来源，优先在现有三场详细同步额度内首次导入。链接撤下时沿用之前成功读取的报名，有来源但未成功读取时尝试原链接。正式分组名单优先，核对失败保留已导入的数据。
- Sites V55 已上线，生产源码 `bb0ade88ab54696898fdfa74fd55648429ca7b58`。发布后于 `2026-11-20T19:07:03.324Z` 单场同步并独立读回，932 条报名、42 条关联记录对应 27 位 HSC 选手、86 个赛程时段。仍有少数共享热身等赛程行待核对。生产基线来自 V54，未带入 GitHub 的待发布门户改动。Web 类型检查、导入和来源回归、组别窗口、通知回归、生产构建通过。

## 2026-11-20 Upcoming 预计组别时段

- 首页和 Mine 从同一比赛、选手、类别、日期的官方候选时段显示最早开始至最晚结束。预计时段只用于展示，确定的出场、提醒和教练安排依旧基于原数据。Mine 同时保留已匹配报名但缺时段的赛事入口。
- 11月20日定向同步后，Wasaga Beach 97 个赛程块、Stratford 77 个，两场当前均未导入报名名单。报名、类别、赛程导入及日历回归通过。GitHub main 推送被自动审批拦截，待本轮明确授权。Sites 生产基线核对为 V53，正在验证仅含本轮改动的版本。

## 2026-11-20 Mine 选手卡片

- Mine 移除与首页重复的比赛和报名汇总，默认按选手显示各自的 Upcoming 卡片。全队及单人筛选继续可用。组别候选时间段作为后续独立改动。此提交尚未部署。

## 2026-11-20 小任务提交约定与手机推送交接

- 用户新增长期约定：每个小任务验证完成后立即单独commit、push并给SHA，明确提醒可以compact；已写入AGENTS.md。手机推送另开会话，优先当前网站Web Push，步骤、用户手机操作、官方来源、权限隔离及原生后续条件在docs/mobile-push-handoff.md。本轮只做文档和工作约定，未实施或发布手机远程推送，未给用户设备订阅通知。
- 原GitHub已推进到f36e30a（未上线门户v1）；本次先正常快进并逐项保护原有21份PDF删除，不把门户/R2/0008顺带部署。11月18日最终运行/CI提交dacaded的[Web regression 44367975890](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/44367975890)当时四项全部success；此前最后一条文档提交因自动审批服务用量限制未执行，不影响已推送运行代码和V53部署。这里补齐该历史验收，不冒充当前生产/最新门户CI状态。

## 2026-11-19 门户视觉现代化方案

- 第二轮：用户要求新增四版不同风格，已独立生成并保存复古、新拟态、瑞士极简和活泼社区运动四张样稿。编号 1–4 仅指第二轮显示顺序，第一轮三张继续保留。设计方案已补充对应风格、生成提示摘要和实施注意事项，尚未选定方向。第三张首次连接中断未产生文件，重试后完成，四张均已显示。该轮仅更新设计资料，未修改运行代码、提交、推送或部署，没有查询线上状态。
- 用户要求保留原站内容、结构和使用逻辑，定制现代外观。本轮核对原站课程／报名页面、原 Logo 与照片、现有门户源码和本地浏览器画面，生成三张独立首页视觉稿，方案见 `docs/portal-visual-design.zh-CN.md`。编号依聊天实际显示顺序：1 冰蓝运动、2 深青绿俱乐部、3 红白编辑风，均为待选概念。
- 文档规定所选视觉延伸至课程、报名、教练、课表、新闻、政策、联系、购物车和内容后台；原内容、导航、登录与购物车逻辑继续保留。未修改运行代码、支付或会员权限，未宣称新设计已验收。
- 本轮只读 Sites `get_site` 返回原项目 active、最新版本 53、当前网址 `https://hamiltonskatingclub.memberportal.dev`；未查询 Worker 执行、D1 数据与小时同步状态，未发布或改变访问范围。此前完整验收后统一切换决定继续有效。
- 为查看当前版本短暂启动隔离本地预览，设计资料收集后关闭；下一步等待视觉选择再实施。未提交或推送本轮设计资料。

## 2026-11-19 门户 v1 提交与 GitHub 同步

- 用户明确要求 commit 并 push。实际核对当前 GitHub 远端名为 `origin`，地址 `https://github.com/Sherrylikeke/hsc-skating-app.git`，分支 `main`；没有改远端、分支或仓库可见性。保留远端至 `dacaded` 的赛程自动导入、通知与 CI 更新，将未发布的门户提交重放到其后；仅项目 Note 出现冲突，已保留双方记录，运行代码无冲突。
- 门户运行源码、Markdown PRD、公开素材、发现／比较文档和回归脚本以 `7fc19ffe97f4d552a4f018f36413b249dbf57b50` 提交，标题 `feat: add HSC portal v1 review experience and PRD`，已正常推送 GitHub `main`。忽略目录中的本地数据库、运行密钥、截图与构建产物未加入提交；无 PRD PDF。后续文档提交仅记录本次同步与验证结果。
- 合入远端更新后重新验证：Web TypeScript、`npm test` 全部 27 项、门户检查 16 组及 Sites 官方构建通过，变更空白检查通过。未为源码同步重复运行上一阶段浏览器验收；本次未查询 GitHub Actions 最终结果，不将本地通过写成云端 CI 已通过。
- 本轮只做 GitHub 源码同步，未调用 Sites 发布、修改生产数据／配置、发邮件或付款；未重新查询生产 Worker、D1 和小时同步状态。门户仍是本地评审 v1，真实收款、旧系统迁移及完整验收后统一切换继续待办。

## 2026-11-19 门户 PRD v1 与本地评审版本

- 用户最新要求“今天出 PRD 和 v1”替代下方讨论期的暂缓成文安排。当前需求基线为 `docs/portal-prd-v1.zh-CN.md`，决策记录为 `docs/portal-decisions.zh-CN.md`；旧 `portal-prd.zh-CN.md` 仅保留历史。PRD 只交付 Markdown，再次核对没有 PRD PDF。分期实现、正式域名、付款页面形态仍明确待定，未代替用户决定。
- 备份运维按志愿 Board、低维护非营利俱乐部简化：优先平台恢复，每周独立加密备份保留最近 4 份，重大改动前额外备份；仅网站不可用与备份失败／逾期提醒。上线前一次隔离恢复，之后重大变更或交接时再验证。每周 4 份是依简化要求采用的默认值；不增设季度演练、值班或重型平台。完整方案与实际接通条件在 `docs/portal-operations.zh-CN.md`，这些基础设施能力尚未启用。
- 本地新增 `/portal` 评审入口与 `/member` 会员别名，原根页和既有比赛赛程入口保留。按原导航与路径复建 31 个入口，保留 Logo，采用深青绿／浅冰绿待评审配色；18 位教练、24 项商品、实际观察到的 1 个班次、年度会员入口和原政策内容保留来源。45 张原图、6 份 PDF 在 `public/portal-assets/`，快照及校验信息在 `data/portal-snapshot.json`；未将课程介绍虚构成可售班次，已知资料冲突显示待核对。
- 新增轻量内容后台，支持草稿／直接发布／版本恢复、独立编辑授权、教练简介编辑、默认私有文件上传、公开文件链接和内容导出；购物车按账号保存并由服务端核定公开目录金额／选手授权。联系表单写本地管理员收件箱。新增 6 张 D1 表及增量迁移 `0008_sweet_blur.sql`，未改旧迁移；源码声明 R2 `BUCKET`，尚未部署生产绑定。健康检查仅返回最小可用性，内容导出不是完整备份。
- 隔离预览启动：`node scripts/preview-portal.mjs`，地址 `http://127.0.0.1:5173/portal`；独立 D1／R2 位于忽略目录 `work/portal-v1/runtime`，只监听回环地址，使用合成账号及随机本地认证密钥，关闭真实邮件。账号和评审步骤见 `docs/portal-v1-review.zh-CN.md`。没有读取或覆盖生产会员数据，没有真实付款／邮件。
- 验收结束已关闭临时预览进程，保留构建及隔离测试数据；下次查看运行上述启动命令即可。
- 本次验证：Web 类型、Sites 官方生产构建、语言检查通过；门户服务端／功能 16 组、既有会员核心 32 组、会员客户端 13 组通过。真实本地 Worker 浏览器验收覆盖 31 路由、Chromium／WebKit 的 30 个桌面／手机渲染与 6 组登录、发布、文件权限、购物车和联系流程，页面错误 0、无横向溢出。最后手机导航与筛选框调整后重构建，并完成两引擎 × 320／390 宽度 4 组复核及截图检查。证据在 `work/portal-v1/browser/`；不是生产账号、真机或真实邮件验收。
- 本轮只读 Sites `get_site` 返回原项目 active、最新版本 53、自定义网址 `https://hamiltonskatingclub.memberportal.dev`；源码写入凭据接口返回 `project_not_found`（404），官方源码助手未能打开远端源码。因此本轮没有源同步、提交推送、保存 Site 版本或生产部署，未改变站点访问范围、DNS 和生产入口。未查询小时同步及生产 Worker 执行状态，不沿用历史状态冒充当前。
- 正式迁移待办：取得 Uplifter 后台导出／真实规则，核对课程资格、容量、候补、折扣、税费、退款、家庭关系和账务；实施 Stripe 支付通知、订单／名额联动与对账、旧会员激活、真实邮件和完整备份恢复；确认三项待定。当前结账由服务端关闭，不生成订单或占用名额。按已确认方向，官网、报名、付款完整验收后再统一切换，不把本地 v1 当作完整迁移完成。

## 2026-11-19 讨论记录与 PRD 输出方式调整

- 用户明确要求分期实现暂记待定，Stripe Billing 与自行调度均未选择；暂不继续追问该项。已确认的 Stripe Payments 不受影响。
- 后续以 `docs/portal-decisions.zh-CN.md` 为当前决策依据，集中记录已确认、待定及待核实项；每项讨论后只维护此记录和必要 Note。现有 `docs/portal-prd.zh-CN.md` v0.9 保留为历史草稿，待所有问题讨论完成后再统一写新的 Markdown PRD，不逐轮生成新 PRD。
- PRD 只使用 Markdown；已按用户要求删除 `output/pdf/hsc-portal-prd-v0.1.pdf` 至 `v0.9.pdf` 共 9 份 PRD PDF，并核对剩余数为 0，现有 Markdown 草稿保留。其他发现和比较文档留档，不再随讨论编辑 PDF。旧条目中的 PRD PDF 路径仅是历史记录，不再作为交付入口。忽略目录的生成脚本已移除 PRD 输出项，避免再次生成；文档变更检查通过。
- 2026-11-19 用户确认邮件服务沿用 Resend，已记录为决策 C11；现有邮箱验证／密码重置适配复用，新门户报名确认等应用邮件采用同一服务。模板、发件域名、账户归属、费用和实际发送配置仍待确认。
- 2026-11-19 用户确认沿用当前 Sites 托管，已记录为 C12 并更新 C05／P03；复用既有 Sites 项目及 Worker／D1，不规划独立 Cloudflare 账户迁移。具体部署、R2 绑定、实际费用和 Board 交接待核实。仅核对仓库 `.openai/hosting.json` 的项目配置，未查询实时生产状态。
- 2026-11-19 用户明确要求正式门户域名先待定，已更新 P06，暂不反复追问域名或改动现有配置；分期实现同样继续待定。
- 2026-11-19 用户确认“官网首页＋会员赛程入口”，已记录 C13：官网为默认首页，比赛赛程通过会员入口进入，原官网 Schedule 仍为课程课表。P09 保留具体路径、旧链接兼容和报名登录后返回原流程的设计工作。已只读核对本地 app/page.tsx 当前仍渲染 MemberApp；本轮只更新决策记录与 Note，PRD／PDF 及运行代码未改，文档变更检查通过。
- 2026-11-19 用户确认“保留 Logo，重新探索配色”，已记录 C14 并更新 P08；不锁定原主色，具体色板与字体留待代表页面比较，原结构、功能和操作流程保持不变。新增 P10 记录下一项 Board 内容发布流程讨论，尚未选择。本轮只更新决策记录与 Note，未制作视觉稿、修改 PRD／PDF 或运行代码；文档变更检查通过。
- 2026-11-19 用户确认“授权编辑可直接发布”，已记录 C15 并解决 P10：已获内容权限的编辑发布网页文字、公告无需另一管理员审核；收费、私人资料及权限管理仍单独授权。新增 P11 记录下一项上线切换方式讨论，尚未选择。本轮只更新决策记录与 Note，PRD／PDF、运行代码及线上配置未改；文档变更检查通过。
- 2026-11-19 用户确认“完整验收后统一切换”，已记录 C16 并解决 P11：官网、报名、付款完整验收后统一切换；具体日期、后台核验、迁移演练及财务核对另行落实。本轮更新 P04，下一项讨论仅有 Uplifter 账号的旧会员首次激活方式，现有 HSC 登录保留。仅修改决策记录与 Note，未重写 PRD／PDF、修改运行代码或执行上线；文档变更检查通过。
- 2026-11-19 用户确认旧会员“邮件激活并设置新密码”，已记录 C17 并更新 P04；现有 HSC 账号与登录保留，去重、旧账号映射和家庭关系待真实资料核验。已核对 Stripe 官方文档支持内嵌及跳转付款界面，新增 P12 作为下一项讨论，尚未选择；分期继续待定。本轮只更新决策记录与 Note，未改 PRD／PDF 或运行代码、迁移账号、发送邮件；文档变更检查通过。
- 2026-11-19 用户要求付款页面形态先待定，已更新 P12；与 P01 分期、P06 域名一起暂缓，不将内嵌建议写成已确认。决策记录补充剩余事项的处理方式，区分方案／样稿比较、旧后台／合同核实及配置设计；C01 至 C17 保持有效，全部问题尚未解决，新版 Markdown PRD 继续等待统一编写。本轮仅改决策记录与 Note，未改运行代码、PRD／PDF 或线上配置；文档变更检查通过。
- 本地源码已核对 Resend 适配，未重新查询线上邮件、Sites、Worker／D1 或同步状态。本轮无运行代码、云端配置、部署或真实交易变更，未发送邮件。

## 2026-11-19 线上收款场景与支付商比较

- 用户确认“线上报名付款为主”并选择“采用 Stripe Payments”，已写入 PRD D09／D10、PAY01 及 T07；不因此删除原有线下付款确认能力。当前需求源为 `docs/portal-prd.zh-CN.md`，阅读版 `output/pdf/hsc-portal-prd-v0.9.pdf`（8 页）。此前前端、Worker、D1／Drizzle、应用内轻量后台、R2 决定保留；Billing 与分期实现方式仍待选择。
- 支付比较及选择结论保存在 `docs/portal-payments-comparison.zh-CN.md` 及 `output/pdf/hsc-payments-comparison-v1.1.pdf`（2 页）。加拿大官方定价、订阅接口、退款、非营利条件与 Stripe 迁卡流程已核对；用户已采用 Stripe Payments，Square 比较留档，Billing 不默认启用。标准本地卡示例：CA$500 一次付款 Stripe 14.80、Square 14.30；CA$1,000 分四次、全部走 Stripe Billing 时合计 37.20，Square 订阅 API 29.20。非 HSC 实际报价，不含额外费用；年度交易量与分期比例尚未知。
- Square 的通用保存卡费率不应套用其 Subscriptions API；本次使用官方 API 页面列示的加拿大 2.8%＋CA$0.30。Stripe 非营利优惠的 80% 可抵税捐款门槛不包括会员、课程或报名费；不预设 HSC 享受优惠。Uplifter 实际支付商、商户归属、未结分期及旧卡可迁性仍待后台／合同资料，未承诺无感迁卡。
- 2026-11-19 再次核对 Stripe Billing 按用量 0.7% 及自动重试文档。建议在保持原金额、扣款日期及结束规则的前提下优先评估 Billing，减少调度／重试维护；用户尚未确认该方向。缺支付方式或部分拒付仍需处理，不能承诺自动追回全部欠款；实际分期规则待后台资料核验。
- 最新两份 PDF 已重新渲染：复核支付比较全 2 页及 PRD 第 1／5／8 页，其他页面图片与上一已验版本哈希一致，日期均为 2026-11-19；`git diff --check` 通过。费用示例算术在上一轮核验，本轮未变。仅修改文档与忽略目录的生成脚本，无运行代码变更，未运行应用回归或宣称集成已验收。
- 本轮未查询实时 Sites、Worker／D1 或小时同步状态，未开通商户、发起真实付款／邮件、迁移卡资料、启用 R2、部署或推送源码。下一项只讨论分期实现与成本，支付商选择不等于开通服务或授权扣款。

## 2026-11-18 官网迁移发现与 PRD

- 已整理 `docs/portal-findings.zh-CN.md` 与 `docs/portal-prd.zh-CN.md`，当前 PDF 阅读版位于 `output/pdf/hsc-portal-findings-v1.pdf` 和 `output/pdf/hsc-portal-prd-v0.7.pdf`。发现文档 5 页、PRD 8 页；PRD 0.7 已重新渲染，复核变更的第 1／8 页，其余页面图片与先前已验版本哈希一致。公开站点证据及生成脚本在忽略目录 `work/portal-inventory-2026-11-18/`。
- 用户明确要求保留 Uplifter 原网站结构、功能与主要使用习惯，重点修改外观，并选择在现有 HSC 应用上扩展；不新建替代应用。2026-11-18 已确认沿用 TypeScript、React、Tailwind、当前 Next 路由体系及 Vinext／Vite 构建方式、现有 Cloudflare Worker 后端，以及 D1 和 Drizzle，已写入 PRD。数据库在原库追加业务表，仅新增增量迁移，保留会员、赛程、关系及历史资料；本轮未执行数据库迁移。CMS 已确认应用内轻量后台，文件存储已选 Cloudflare R2；下一项确认支付收款场景，再比较服务商，托管部署及备份继续逐项确认。未据此升级依赖或修改运行代码。原先的栏目合并、流程重排和 Stripe 建议不自动视作已批准要求。
- 独立 CMS 比较已保存在 `docs/portal-cms-comparison.zh-CN.md` 和 `output/pdf/hsc-cms-comparison-v1.1.pdf`（3 页，记录 CMS 选择当时状态，后续技术决定以当前 PRD 为准）。用户在比较后明确选择“回到应用内轻量后台”，替代比较阶段的 Sanity 建议；PRD D07／T05 已记录为确认。Board 复用现有账号，服务端分别校验内容编辑与会员、私人关系、财务权限；内容及版本记录存 D1，后台由本项目开发维护。原三项独立方案资料留档，未安装 CMS、申请优惠或开通云服务。
- 用户明确选择 Cloudflare R2，PRD D08／T04 已记录：图片和 PDF 存 R2，D1 保存文件键、类型、大小、版本及可见性，现有 Worker 校验上传与访问，草稿和受限附件不公开。当前仓库 `.openai/hosting.json` 的 R2 仍为 null；仅确认方案，实际开通、绑定、费用及备份待定，未实施上传服务或更改部署配置。此为仓库配置核对，不是生产绑定实时查询。
- 用户确认目前没有 Uplifter 后台权限。31 个公开页面或入口、6 份 PDF 已清点；登录后流程、后台配置、会员导出、财务余额、分期和现用支付商仍待核对，不能宣称功能或财务迁移已验收。
- 本轮仅新增文档及阅读版，未修改运行代码、现有账号权限、数据库、部署、DNS 或收款配置；未发送真实邮件或付款。未查询实时 Worker、Sites 部署及小时同步状态，不更新其历史快照；未进行生产部署或源码推送。

## 2026-11-18 Niagara正式分组、自动导入及站内通知（V53已发布）

- CI44365996146已通过regression、dependencies和existing生产Worker机型组，证明原RSC开发预览崩溃已被生产预览方式避开；representative停在浏览器依赖安装阶段超过十分钟，尚未运行UI断言。给现有三次安装重试增加单次180秒及kill-after15秒边界，apt metadata刷新60秒，避免卡住安装独占整个20分钟job。仅重试安装，不重试网页断言；不调整机型或期待。后续整体验收以该CI修复的新run为准。

- 最终Sites运行源码daded9fc1aeee6e7255d0c80257a52e161b7e375；V53保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_3df6e5d1c85081918da5380811a490ab，部署appgdep_6afde70949f88191b75ecd8d9c279839于17:57:41Z成功，env9/MCP ready/public。V52先发布完整导入与通知，V53仅补小屏页头定位。用户已明确批准官方Sites助手在沙箱外隐藏stdin使用本站短期令牌、推送原Sites仓库并发布及定向同步Niagara，最初凭据审批阻断已解决；没有在文件或输出中保存令牌。正式域名首页200、匿名club及official-notifications均401；最终JS/CSS与验收构建SHA256一致。CSS为BrP-lQga.css/F22E9D255B5F5981C3C7157C29C3EB853DD5F6BC38CE0F723C87BC34E6DF562A。验收记录outputs/niagara-auto-notifications-release。
- 修复前V51虽能发现Entry Lists与Schedule as of Nov.17，Niagara详细导入仍停11-16、547条Interim且blocks0。根因包括详细选择没有稳定续导、省略年份日期不被解析，以及无末尾斜杠的目录重定向导致相对PDF地址错误。现仅借用文档唯一明确年份并校验星期；按实际重定向地址解析相对链接，同时保留www别名缓存键和同源边界。明确STAR1双组及连续STAR4 Boys共用热身时段可匹配；不猜个人分钟。
- 每次sync_hsc_calendar由服务器完成日历、最多三场独立链接轮换及最多三场完整导入，返回detailChecks/checkedEvents/errors，nextEvents为空时不重复执行。新发布/修订和未完成批次优先，保留近赛和最久未检查轮换；默认每场4份PDF，已有HSC关联选手最多12份，45分钟尝试冷却。正式分组逐人替换旧Interim，未完成保留其他资料；全部核对后清理被替代旧来源，移除的有效旧PDF仍保留待核对。解析版本schedule-bands-6。
- 新增公开官方更新outbox、小铃铛及60秒可见页面检查，新通知自动重读已存赛程，已读状态跨刷新保存。按当前My Skaters投递并即时核对移除偏好、停用和读取归属；不扩大私人要求/教练备注权限，不发邮件或系统推送，不改schema。仅实质变化通知，检查时间/哈希不重复提醒，原队列重试保留。通知按钮在手机现有页头第二行，44px触控，不产生额外隐式行。
- 17:38:40Z完成七轮Niagara定向导入：83/83份正式名单、pending0、579条报名、23位生产档案关联选手、74条时段、errors空；独立只读状态确认detailCheckedAt/detailSuccessAt相同，23条预览均为确定组别时间。Leia Jin为12-05 08:00–08:30/Duliban Rink。生产包含既有人工档案关联，故匹配23与静态本地候选样本22不同；没有改写身份匹配。V53上线后再次确认数据保持完整。只读逐份官网83PDF报告work/niagara-verified.json不用于覆盖生产资料。
- 原Automation_a2b3ae8946b48191937bd484365e1ec2仍启用、HOURLY/INTERVAL1/Toronto，没有新增任务或恢复已删除heartbeat。18:02只读已观察实际无人值守执行：lastCalendarSuccess推进17:59:59Z，Whitby18:00:32Z、Keswick18:00:50Z、Nickel Blades18:01:04Z及Nepean18:01:17Z有新详细检查。人工最后一次仅Niagara17:38:40Z，未调用全量日历或其他赛事工具。Nepean仍因不明确的START/END或冰场表头待核对，不能称该轮全量成功，也不承诺所有赛事一小时内导完。记录automatic-round.json。
- 本地线上基线23项回归、主线27项回归、类型、构建与真实Worker/临时D1通过；覆盖自动服务端导入、七场轮转/单场失败不阻塞、真实目录重定向、账号/来源/已读隔离和私人权限。最终构建Chrome/WebKit×320/1280px×中英文×两入口16通知视图全部通过，含自动重读、已读持久化及无溢出，已复看320px截图，报告outputs/niagara-auto-notifications-browser-header；不冒称生产账号登录或真机验收。所有本轮本地预览已停止。
- GitHub运行与CI提交c6d22205ae17b07d3465d626cb4548f4aeb6d00d已正常推送原main，保留Sites最终源码为祖先。CI44365996146的核心回归/依赖已通过，手机两组仍待最终结果。此前CI先发现未适配通知端点的账号/会员fixture及页头隐式行，均已修复且保留严格断言；随后失败页面捕获Vite开发预览RSC“Cannot read properties of null (reading 'use')”，手机CI改为构建后用Wrangler本地生产Worker执行全部原旅程，无断言重试、无减少机型。独立会员审核控件通过；曾被收停预览中断的本地主线全流程不计通过。
- 使用隔离工作树niagara-auto-notifications及niagara-main-integration；原工作区21份PDF删除逐项保护，未暂存/恢复/提交。GitHub待发布的日历/比赛准备/订阅及0006–0007迁移独立保留，没有加入本次Sites包；原生工程、邮件配置、站点受众和小时任务均未改变。GitHub更新与Sites上线分开记录。

## 2026-11-16 Niagara Schedule链接与更新成功判断

- 用户反馈Niagara已有Schedule而应用赛事页只有Interim/官网链接，要求核对频率与更新成功依据。实时Sites为V50/public，原Automation_a2b3ae8946b48191937bd484365e1ec2仍启用、每小时America/Toronto执行；同步快照lastCalendarSuccess为2026-11-16T15:15:02.574Z，而Niagara详细检查仍是11-11T14:24:06.541Z。不能将任务启用或日历成功当成每场文件成功。
- 官方页明确Schedule已发布、正式Entry Lists稍后；Schedule.pdf为两页。2026-11-16T16:07:08.219Z仅定向同步SO-325865，保存https://skateontario.org/wp-content/uploads/2026/08/Schedule.pdf，仍保留Interim547条/23位关联选手。两页缺少解析器可确认的独立日期，blocks=0/errors非空；不制造最终分组与个人时间。当前链接可打开，PDF解析未成功。近180分钟Worker errors_only日志为空，但业务解析警告属于HTTP200内的部分失败，不能据此断言全量健康。
- 新增日历内部独立官网链接轮换，每次最多三场、按最久未尝试排序，失败也轮换；不等待或下载PDF，不改变既有详细导入上限、小时任务、名单/赛程/私人数据。当前37场约13个成功小时轮次覆盖链接，不承诺每场每小时更新。赛事页明确标Schedule PDF并保留较完整的带日期标签；赛事卡片区分PDF已公布与时段尚未导入。
- 管理员诊断区分linksAttemptedAt/linksCheckedAt和detailCheckedAt/detailSuccessAt；普通账号只返回链接与待确认提示，不返回原始错误与内部时戳。增加逐场同步状态返回官方Schedule/Entries链接供核对，提醒自动任务按nextEvents原序执行，不能重新取最近三场。没有新增任务、schema、账号或邮件配置。原工作区本轮核对为21个未提交PDF删除，继续隔离保留。GitHub main已推进到44c5cb9，包含尚未部署的日历/比赛准备/订阅与0006/0007迁移；本次Sites只部署现有线上基线的链接修复，另在最新GitHub主线合入同一修复，保留未上线功能及其发布范围。
- 源码基线d28bfe4；官方助手同项目打开成功。完整回归21/21、最终Web类型、8组同步客户端及官方生产构建通过；真实Worker/临时D1验证7场3轮独立链接更新、部分失败不阻塞且不读取PDF。Chrome/WebKit×320/1280px×中英文×家长/管理员共16视图全部通过，Schedule链接/带日期标签/新窗口/普通账号诊断隐藏及无溢出均核对；复看320px家长截图。浏览器报告位于本会话outputs/niagara-documents-browser，均隔离API，无生产账号操作。默认临时Chrome配置与开发HMR曾阻断检查，改用工作区临时配置和已构建生产预览后完整通过，未放宽断言。发布与回读结果见下方。最新GitHub main上的合并保留全部待发布功能，类型与25/25回归通过；该完整主线不用于本次生产部署。


- 已部署V51，Sites运行源码b77337bd42c848fe73b96f80ebdf6141345c20ae，保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_744d8fc48af48191a4b3257ea829d6ce；部署appgdep_6afb312965988191837df183a8997e95于2026-11-16T16:37:12.409057Z succeeded，env9/MCP ready/public。未包含GitHub主线上未部署的0006/0007迁移及准备/订阅功能。
- 16:37:52Z定向重读Niagara，16:38只读状态再次确认linksCheckedAt/linksAttemptedAt已持久化、Schedule as of Nov.11与Interim链接均存在，547条/23位关联、blocks=0；两页PDF日期警告保留，detailSuccessAt尚无成功记录。全量日历的人工验证被自动审批拒绝，理由是超出本轮Niagara范围，未重试或间接绕过；独立轮换通过离线及临时D1验证，生产仅验证单场写入/回读。
- 正式域名16:38:34Z首页200、匿名club401，线上BpqZDo6J.js与本地构建SHA256一致（2133083b90a758e7a6b7d98ca801616847311e5818c087860cb052c012bebd92）。重新查询原小时任务仍启用且无更改，最近日历成功为16:07:27Z。没有重建手机原生包；开发和生产本地预览均已停止。安全验收记录位于本会话outputs/niagara-documents-release。
- 最新GitHub main已正常推送7b985c2f682ca4df17d5b7014ad04ac6ed28fcf5，保留全部待发布功能；其[CI43909315702](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43909315702)四项全部success（regression、dependencies、mobile-browser existing/representative），含类型、25项回归、构建、临时D1和原有/新增机型交互。收尾提交73a2c02将已部署Sites源码作为第二父项合入主线历史，树中保留已验收的新主线实现，便于后续正常快进同步Sites；原工作区已快进，21个原有PDF删除逐项相同。后续仅补本条CI验收记录，不重部署或重复功能测试。

## 2026-11-16 补充普通／小屏 iPhone 与安卓直板机

- 在main ffaf95d干净工作区上补充 iPhone 16、iPhone SE（第三代）、Galaxy S24；采用仓库现有Playwright 1.64.1设备参数，不把物理分辨率当浏览器视口。原iPhone 17 Pro／Pro Max、Z Flip 6及320px专项均保留。
- 新增中英横竖屏导航／选择器12组、日历12组，以及中英竖屏观赛6组、比赛日／报名／订阅6组，共36组通过。发现比赛日顶部读取／返回各占一行，短屏首项时间被底部导航遮住；仅调整该视图的手机CSS，将两入口合为一行并收紧间距，保留时间字号和全部操作。断言改用实际导航边界，同时验证到场与官方组别时间；原320/390px四组亦通过。
- 机型集中在scripts/browser-devices.mjs；CI按existing／representative两组并行，独立保存截图，避免串行扩大单任务耗时。默认日历26组、准备流程10组，未放宽或关闭原回归断言。实施与模拟范围记录在docs/mobile-web-install.md。
- 本轮Web类型、24项功能回归、生产构建及变更检查通过；已复看小屏比赛日与S24日历截图，两个预计时间完整。截图／报告在忽略目录work/representative-phones，日志work/representative-*.log；所有测试使用隔离API，没有操作生产账号、私人资料或发送邮件。仍不是上述机型真机验收。
- 本轮未查询或变更Sites、生产Worker／D1、邮件、原生工程及小时同步状态；沿用用户暂停Sites问题的范围，只提交推送原GitHub main并核对Action，GitHub同步不等于网站上线。
- 首次源码83efff3的[CI 43844083367](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43844083367)中，原有机型、功能／Worker回归与依赖检查通过；新增机型的iPhone 16英文比赛日因Linux WebKit字体换行较多，首项时间触及底部导航。下载截图复核后再次收紧手机容器／卡片内边距，不缩小时间字号或放宽边界断言；本地全部10组比赛准备及生产构建复验通过。
- 最终修复源码4b838c28dd299c5a3b0cbe41fc80375d11b821ff已推送原GitHub main；2026-11-16 [Web regression 43845461203](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43845461203)整体success，regression、dependencies、mobile-browser (existing)、mobile-browser (representative)四项全部通过，包含新增三款36组检查及原有机型。后续仅补记本条验收结果，不修改运行代码或重新部署。

## 2026-11-16 比赛准备、报名看板、更新状态与日历订阅

- 用户选择按比赛日、个人报名、资料更新状态、订阅的顺序实施，明确暂不做赛程变更摘要；本轮采用3个GPT-6.1 Sol extra-high子代理并行实施，主代理集成和验收，没有新增依赖或改造原生工程。
- 新比赛日页面复用官方赛程与已授权教练计划，显示至少提前60分钟到场、官方组别及已有两项预计时间、冰场和集合；准备清单按账号／日期／孩子保存本机，可打印／保存PDF。主页与个人赛程增加入口。
- 个人报名看板按账号持久记录考虑／已提交／候补／不参加，多孩子独立，官方／Interim名单另列；后台每次校验当前My Skaters，不把个人计划当官方报名或私人授权。
- 普通用户可看安全的资料新鲜度摘要，成功时间与尝试时间分离；未完成／旧解析资料保持待核对，同步失败保留上次有效赛程。诊断和重试继续使用管理员Reference及原检查入口，没有扩展小时同步任务。
- 日历新增可替换／撤销的个人订阅网址，只导出当前My Skaters的确定官方组别时段，数据库只存令牌哈希，读取时重核账号状态、认证版本及偏好；不含私人备注、教练计划、估算或闹钟。一次性导出保留，第三方日历刷新由客户端决定。
- 新增D1迁移0006／0007与对应schema快照，旧迁移未改。本轮24项功能回归、最终相关回归、Web类型、生产构建、许可检查及真实Worker／临时D1回归通过，包含新API和失败后赛程保留；新流程320px Chromium／390px WebKit中英4组、原日历14组、390px个人赛程中英2组均通过。清单日期切换后的WebKit断言原先未等待本机状态恢复，补充就绪等待后通过，未削弱持久化断言。主代理复看窄屏及完整页面截图，首项到场／官方时间可在首屏查看，打印PDF留作本地验收。资料与实施配置见docs/planning.md和docs/calendar.md。
- 本轮没有查询或修改Sites、生产D1、Worker实时状态或小时同步执行记录；遵照用户暂停Sites问题的要求，生产发布及两项迁移仍待拥有原Sites项目权限的所有者完成。不能把GitHub源码同步视作网站上线；未验证真实第三方日历刷新或手机真机。
- 首次源码0da04a3已推送main；[CI 43837607041](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43837607041)发现资料状态模块新增运行时导入缺少.ts扩展名，两项直接运行TypeScript的Starting Order回归失败。已补齐扩展名并在本地重过这两项，未改变业务行为或放宽断言。比赛日中英样本PDF均为A4一页；所有截图和本地日志保存在忽略目录work/planning-browser及work/planning-*.log。
- 最终运行源码e014397b32f4b831e6c284459a9d87be8f9a9758已正常推送原GitHub main；2026-11-16 [Web regression 43838133221](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43838133221)整体success，regression、dependencies、mobile-browser三项全部通过，含新增4组比赛准备完整流程。后续仅补本条验收记录，不修改运行代码或重新部署。

## 2026-11-16 窄屏日历预计时间裁切修复

- GitHub main 0749535 的 Web regression 43699761186 在 Galaxy Z Flip 6 英文竖屏失败：并排日历卡片换行后，预计开滑时间超出卡片高度。下载的CI截图确认裁切；本地新增320px用例也在修改前复现。
- 日视图每15分钟网格最小高度从36px调整为60px，给两项预计时间留出换行空间；统一拉伸时间轴，保留官方组别起止与时长比例。未更改官方/预计时间算法、权限、资料、依赖或原生工程。
- 浏览器断言分别核对预计热身/开滑标签和时间值，并逐段检查实际文字矩形是否越过卡片边界；新增320px中英文竖屏。三机型、中英、横竖屏及新增窄屏共14组Chromium/WebKit完整流程通过，含筛选、返回、当前线、ICS及账号朋友隔离。截图在本机忽略目录work/calendar-layout-fix/after，使用隔离API，未登录生产账号或发信。
- 本轮Web类型、20/20功能回归、官方Sites助手生产构建、构建许可检查及真实Worker/临时D1回归通过。Windows默认沙箱临时目录下D1初始化报internal error，改为仅本次进程使用工作区work/calendar-layout-fix/tmp后通过；未改测试或系统配置来跳过断言。
- 2026-11-16只读Sites get_site确认原项目active、latest_version_number=50、正式网址https://hamiltonskatingclub.memberportal.dev；源码凭据接口仍返回Sites project not found，官方源码同步/部署未完成。未查询实时Worker及小时同步执行状态，不沿用历史快照。后续待Sites恢复原项目源码访问后再部署，GitHub推送不等于网站上线。
- 修复源码8437658496410a1c50498ec8b8afbfe65f493773已正常推送原GitHub main；2026-11-16关联[Web regression 43828851574](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43828851574)整体success，regression、dependencies、mobile-browser三项全部通过。云端手机任务已执行新增窄屏断言及后续个人赛程检查。后续仅补记本条验收结果，不重复部署或更改运行源码。


## 2026-11-15 免费日历优化与 MIT 声明（已验收，待部署）

- 在 main d28bfe4 基础上保留 FullCalendar Standard 7.1.4，新增7天列表、我的全部/单人/朋友筛选、当前时间线和当前范围内下一未结束组跳转。日期/模式/筛选随URL恢复，不改变主页选手或私人关系。卡片复用原预计热身/开滑算法，时间格采用简短标签，列表和详情保留官方/预计区别及缺资料提示。
- 新增单次 .ics 导出，仅含当前月/日/7天及当前筛选的已确认官方组别时段。排除未定安排、模糊DST时段及私人备注，不加入估算或闹钟。支持UTC时间、稳定UID、去重、文本转义和UTF-8折行；页面说明后续官网修订不会自动更新，手机沿用系统分享适配器。
- Web/Capacitor共用构建插件，自动附带FullCalendar React/Core、headless-calendar及temporal-polyfill的完整MIT许可和当前版本。日历底部可展开查看；CI新增构建产物许可检查，四个Web/Capacitor/Android/iOS静态输出的许可原文均核对一致。实现与复验入口见docs/calendar.md。
- 本轮20项功能回归、Web类型、官方Sites助手生产构建、隔离Worker/临时D1回归通过；后续简短标签改动再通过相关教练时间、日历/ICS及语言检查，最终Web类型/生产构建通过。三机型（iPhone17Pro、GalaxyZFlip6、iPhone17ProMax）×中英×横竖屏12组Chromium/WebKit浏览器流程全部通过，含筛选、刷新/后退、账号朋友隔离、焦点跳转、当前线、预计文字不裁切、实际下载及许可展开。截图与下载样本在本机忽略目录work/family-calendar。全部使用隔离API，未代登生产账号或发送邮件。
- Capacitor最终静态构建、10项安全适配检查及Android/iOS资源sync完成；未生成新APK/IPA，未验证真机系统分享或Apple/Google日历实际导入。sync仅有三份原生配置的换行变化，已核对内容未变，不纳入提交。
- 2026-11-15只读Sites get_site返回原项目active、latest_version_number=50；源码凭据接口返回Sites project not found，无法通过官方助手打开源码/同步/部署，本轮新功能尚未上线。04:31 Toronto正式域名首页200，匿名club API401；未查询小时同步执行状态，不沿用历史快照。按用户要求完成本地验收后正常提交推送原GitHub main，不更改站点、仓库可见性或数据库。

## 2026-11-12 Assigned/Public报名提醒与官方时分

- 用户反馈Milton Provincial和Kitchener-Waterloo STAR 1–4即将报名却无提醒，要求分别展示Assigned/Public开放及关闭的日期和具体时间。只读核对V49/public、原小时任务启用；D1中Milton尚无offeredCategories，Waterloo已有STAR 1–4范围但两者均无详细读取时间。原逻辑只按Public开放前7天且丢弃时分，第三个详情轮转名额未优先补近期报名资料。
- 改为按最早Assigned/Public阶段前7个Toronto日历日提醒，仍需Public截止明确并在截止时隐藏；展示两阶段4个官方日期/时分（ET），Assigned资格提示仅分配/受邀选手可用。原近一年类别匹配、Senior/新手保护、Interim与正式名单赛程保留。官网当前赛事页优先于有冲突的旧PDF；相同日期端点可补缺少时分，不能将旧关闭时间移到新日期。
- 第三详情名额优先处理7日内开放/仍开放但类别或具体时间不完整的赛事；当天已尝试冷却，保留最近两场、总量最多三场和失败保留旧资料。上线后仅定向同步这两场官方资料，不直接写入/重置生产数据，不修改小时任务。全日历同步被自动审批以范围过广拒绝，采用其建议的两场定向同步完成需求，未绕过拒绝执行全量写入。
- 官网核对：Milton Assigned 11/12 10:00–11/16 23:59，Public 11/17 13:00–11/19 23:59；Waterloo Assigned 11/16 10:00–11/18 23:59，Public 11/19 12:00–11/23 23:59，均2026年ET。Milton旧PDF写Public关闭11/18且正文开放12:00，与更新赛事页不同，按赛事页11/19和13:00显示并保留官方链接。
- 原工作区存在15个未提交PDF删除，使用本会话work/registration-reminder-fix隔离detached工作树，从c42d073基线实施；不将这些删除混入提交。新增官方事实样本、日期/时分/来源优先和同期报名详情选择回归。
- 完整回归20/20、首页19组、Web类型与官方助手生产构建通过。真实Worker/临时D1回归通过，新增确认报名阶段具体时分与时区持久化；修正旧测试依赖Public位于数组首项的断言。Chrome/WebKit×320/1280px×中英文×Milton/Waterloo×首页/个人页共32个页面通过，检查全部4个时分、类别范围、Assigned提示与无横向溢出；使用隔离API，未登录或更改真实会员。截图/报告在本会话outputs/registration-phases-browser。最终部署、同步和GitHub验收记录在outputs/registration-phases-release，完成后补记。
- 运行源码ab6acd25b678c3c51e3f4fbe421ac00cd453e190已推送原GitHub main与Sites源。V50保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_c9346810c98081919aa8a51264153f12，部署appgdep_6af61fe713f481919fe837ce2dd088f9于2026-11-12T20:22:12.742380Z succeeded，env9/MCP ready；保留public范围、数据库、邮件配置及原小时任务。正式域名20:22:56Z首页200、匿名club401，线上C9iv3g0g.js与本地最终构建SHA256逐字节一致（66fe77b104c5bcf85ae6a7ecc7a43b80bd7f6c8d7005f867e9e34e4d18eafdef）；本轮未重建原生安装包。
- Milton于20:23:09Z、Waterloo于20:23:26Z定向同步成功，两者errors均为空，返回已保存的两阶段4个日期/时分与America/Toronto。Waterloo只读D1投影进一步确认时分、类别和detailCheckedAt已持久化；受工具单行大小限制未继续分页读取无关大赛事。20:27:31Z对两场最新网页及其当前链接PDF执行与Worker相同解析，验证实际Milton Juvenile及Waterloo新手类别均产生提醒、4个日期/时分均一致；Waterloo当前公告已更新为Nov-12版本，同步已自动读取。预览已停止。
- 运行源码的GitHub Web regression 43299559095三项（regression、dependencies、mobile-browser）全部success：[运行结果](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/43299559095)。后续仅补本记录和验收文件，不重复部署或重跑输入未变的已通过检查；最终凭据保存在本会话outputs/registration-phases-release。

## 2026-11-11 Web regression持续失败修复

- 核对GitHub今天12次failed运行：regression（类型、功能、生产构建、临时D1 Worker）及dependencies均success；11次mobile-browser交互检查失败，另一次43061487443在Ubuntu镜像下载libsoup依赖时404。两次cancelled另列，不作为功能失败。代表失败日志为43010079488（首屏完整观赛行高度断言）及43099839027（注册测试仍寻找旧的俱乐部名单姓名label）。
- CI浏览器脚本未跟上已发布流程：家长改为Child's full name、首页已由metrics/next-event换为HomeEvents、观赛默认关注俱乐部选手且新说明/时间详情增加页面高度。更新为库内/库外孩子及邮件首发失败三种注册反馈，核对实际提交的parent角色和孩子名；主页验证已进入名单的本人赛事及空偏好；观赛验证滚动后整行完整可读、不被固定导航遮挡，保留原筛选、跳转和返回位置断言，并加强账号间默认关注/客组朋友/取消选择的双向隔离。
- 浏览器系统依赖安装遇到镜像/下载失败最多重试3次并刷新apt索引；业务测试断言不重试、不忽略。始终上传设备交互、观赛、月历、家庭赛程截图/报告及预览日志，覆盖原先只上传月历而漏掉的失败证据。
- 修改仅涉及CI、浏览器测试与本说明，不修改运行代码、依赖版本、生产账号/数据或网站部署。JavaScript语法、workflow YAML及差异检查通过；本地三机型导航/横竖屏12组、观赛6组、月历12组及390px个人赛程中英文2组均通过，包含Chrome/WebKit注册反馈及账号恢复。个人赛程新增Upcoming卡片后，详细赛程改验实际滚动可达；会员首页入口首屏、官方时间/预计时间区分、历史导航及权限断言继续保留。家庭赛程失败时现也捕获整页截图。
- 本轮截图/报告在本会话outputs/web-regression-fix，提交后由GitHub Web regression运行全部三项作Linux环境验证；最终运行链接、源码提交与三项结论记录于该目录ci-result.json。本轮未重新查询或部署线上站点，生产状态仍以上方/下方先前带时间的记录为历史快照。
- 首次修复c6997bc的云端运行43107435025已通过功能/依赖及前三组手机流程，最后个人赛程贴齐顶部的位置断言在Linux失败。本轮新增上传成功保留了完整页面；改为将赛程滚动居中，同时检查整行上下边界均在可用视区，避免依赖顶端精确坐标，并在失败输出具体边界。后续运行结果仍以本轮ci-result.json为准。

## 2026-11-11 Ava Juvenile开放报名漏显示修复

- 用户反馈Ava Medeiros已是Juvenile，首页未显示开放的Provincial。复现V48问题：最新个人记录Juvenile / Singles省略Women及年龄，Lake Superior已存offeredCategories使用Juvenile简写，两者均无完整赛程category key，被上一轮严格检查漏掉。只读D1投影确认Lake Superior公开报名11月10日至12日及Juvenile类别，与官方Announcement核对；未读取或修改账号、私人关系或生产数据。
- 报名推荐兼容明确级别的通用单人滑类别；最新个人简写只从本人近期同级别/项目明确记录补充性别，同一赛季补充年龄，冲突不推断。使用Ava真实已收录历史及官方赛事类别/日期子集复现；不把STAR9/Pre-Juvenile旧级别重新并入，不放宽官方赛程匹配。Senior/新手、公开报名7日窗口/关闭规则、Interim赛事及权限均保留。
- 完整回归20/20、首页17组、Web类型及官方助手生产构建/真实Worker+临时D1均通过。Chrome/WebKit×320/1280px×中英文×Juvenile通用/完整类别共16个实际页面检查通过，无溢出；使用隔离API及已收录公开历史，无真实会员登录或生产写入。预览已停止，本轮未重建原生包。
- 运行源码0b20d652a82092e6f8c9e87a609bda09c24ca317已推送原GitHub main。V49保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_efe271a50a1c81918065a7d4a8049bdd，部署appgdep_6af4d7e567588191b77415795eb4f4ac于2026-11-11T21:02:42.267329Z（Toronto16:02）succeeded，env9/MCP ready；原public范围、数据库/邮件配置、小时任务保留。
- 正式域名21:03:00Z只读验证首页200、匿名club401，线上5UZil52g.js与最终本地构建SHA256一致（76e59ba334b18ff147c959aad9705eaf2ee3c618859610fc88e659fa7057bd3f），7日窗口仍在。证据为本会话outputs/ava-juvenile-release/live-checks.json及outputs/ava-juvenile-browser/report.json；后续仅补文档并推送，不重复部署。

## 2026-11-11 首页按近期报名组别推荐

- 用户要求Upcoming for my skaters参考选手近一年报名category；Breken已是Senior Women，不推荐Provincial或STAR 1–4；没有比赛记录者默认STAR 1–4，不推荐Provincial/Sectional。本轮复用V47/public站点，小时任务只读核对仍启用，未修改。
- 用户随后将报名提醒提前量由14天改为7天：在公开报名开放前7个Toronto日历日起显示，已经开放且未截止继续保留，超过公开截止后隐藏；未知公开截止不显示。打包过程因该追加要求主动停止后重新构建，旧中间版本未发布。
- club API从现有D1读取个人记录，只增加近一年类别/日期及是否曾报名标记，独立于最近6条卡片；排除退赛、队伍、未来及过期记录作为近期推荐证据，但保留曾报名标记以免将老选手猜为初学者。前端合并当前官方名单，各项目分别取最新组别，短/自由滑视作同一级别；保留不同项目、准确类别/年龄匹配，修复Women空类别key误匹配。全部历史档案、名单、权限和数据库schema保留。
- 无比赛记录者仅默认STAR 1–4；仅有旧历史或模糊类别者等待新证据。已入Interim/正式名单赛事继续展示，并沿用公开关闭隐藏报名、官方赛程确定性和由近到远排序。本轮未重建原生包，未操作真实账号或邮件。
- 本地完整回归20/20、Web类型通过；最终首页16组检查覆盖真实Breken历史、逐项目升级、组合舞蹈级别、初学者、过期/模糊/无效日期、闰年及7日窗口边界。官方助手最终类型/生产构建/真实Worker+临时D1均通过，API验证近一年类别独立于最近6条，排除未来/旧/退赛/队伍作为近期证据且保留曾报名标记。Chrome/WebKit×320/1280px×中英文×Senior/新手/升级多项目/兄弟姐妹共32个页面通过、无溢出；隔离API样本，非真实会员登录。
- 运行源码3a51d94cb10b51231340a0b7d6a313e08c85d751已推送原GitHub main；V48保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_208075f804788191ab97a1606bf74e88，部署appgdep_6af4cb37c4fc81919e9571e495e1d61f于2026-11-11T20:08:36.617820Z（Toronto15:08）succeeded，env9/MCP ready，原public范围及数据库/配置保留。
- 正式域名20:09:21Z只读核验首页200、匿名club401，线上Bm2v-w32.js与本地最终构建逐字节SHA256一致（a56a1017459340514d325142ae3e0b0fa1db17ffa3a55a9bbcd531a415465c61），确认7日窗口代码已上线。证据在本会话outputs/home-recommendations-release/live-checks.json及outputs/home-recommendations-browser/report.json，预览已停止；后续仅提交推送此文档，不为文档重复部署。

## 2026-11-11 教练姓名更正

- 用户明确更正Jen Jackson为Jennifer Jackson、Bryce Davidson为Bryce Davison，取代AGENTS旧拼写保留约定。两处原始名单分配、注册/编辑下拉、选手资料、教练赛程及示例统一新拼写；只更正完整教练标签，不替换其他人名或改会员账号姓名。
- 共用姓名规范化同时读取旧数据库标签、已选教练姓名及注册申请，保留旧拼写匹配；管理员/家长后续保存使用新拼写，自添教练仍只允许本人。历史原文与私人关系、选手ID、版本保护均保留，无schema迁移、数据种子覆盖或真实账号操作。
- 本轮20/20既有回归通过，新增旧/新拼写互认、名单建议去重、其他姓名和分隔符保留检查；Web类型通过。最终官方助手类型、生产构建及真实Worker/临时D1回归均通过；新增旧数据库标签在club/单人编辑/批量编辑三种API显示新姓名、下拉不重复和版本不变的验证，原权限/注册/家长审批继续通过。

- 运行源码6f05044f5ffdd1486dc5ad1e582a829d4c9e1211，V47保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_b13c2e2ad2f48191ac2601acb1c9fd09，部署appgdep_6af4bc8da79481918fe87536ca42cd2d于2026-11-11T19:06:00.329470Z（Toronto14:06）succeeded，env9/MCP ready；维持原public范围、数据库/邮件配置及小时任务。
- 正式域名19:06:27Z只读验证：注册教练名单仅Bryce Davison、Christy Baltzer、Jennifer Jackson，旧拼写不再显示；首页200，匿名club401。证据在本轮outputs/coach-name-update/live-checks.json。既有原生客户端重新读取API也取得新姓名；本轮未重建APK/iOS、未真机测试或实际账号改动。GitHub main已正常快进4423061至6f05044；后续仅补此说明并推送，不重复部署。

## 2026-11-11 家长注册与孩子准入分流

- 用户明确家长注册必须填写孩子姓名并查HSC库：未匹配仍可注册，交管理员核验准入；匹配库内选手后仅审批亲子关系。本轮基线f89d75a/V45，实时Sites核对public且原小时任务启用。未更改数据库schema、邮件配置或站点范围。
- 服务端记录matched/missing/ambiguous，忽略客户端伪造匹配标记。名单外家长仍需验证邮箱，只得共享赛程；不自动创建档案、私人角色或关系。库内身份明确选手在关系审批同一事务确认准入，保留已有档案字段；曾停用准入而失效的其他旧关系不会被恢复。同名多档案需明确选择一个，审批前不默认把同名档案全加主页；identityPending档案保留准入核验。
- 管理员家长申请显示提交姓名、匹配分流、选手选择、核验准入和批准亲子关系。库外可从原申请准备新档案，保存准入后在原申请直接关联，无需另建邀请。审批更新保留管理员表单选择；空关系、未准入、重复审批、角色冲突、停用及四人上限继续由服务端检查。仅影响后续注册/审批，未操作真实会员申请。
- 20/20完整回归、Web类型、含新增分流/撤权保护的核心权限回归通过；Chrome/WebKit在320/1280px、中英文8组完整注册及审批流程通过，使用隔离API样本、无真实发信。最终生产构建、Worker、部署和手机资源结果在完成后补记。最后修正管理员旧说明，移除与新家长流程冲突的“另用邀请”提示；不重跑与此文案无关的浏览器组合。
- 最终官方助手执行类型检查、生产构建及真实Worker/临时D1回归均通过，源提交d8bde52c5c698b03c5690aa7ee9bebcad011d743。Worker新增用例先确认identityPending档案不能走未准入快速审批，修正该隔离档案身份状态后验证库内一次审批保留全部字段；库外姓名需创建/准入后显式关联，重复审批409。此前测试变量重名、旧隔离档案身份待定均已修正并通过；未变更真实账号或申请。
- V46保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_82aac61316788191824763c640a65eaa，部署appgdep_6af4aa7358848191ae2dc00d7aab4228于2026-11-11T17:48:46.022174Z（Toronto12:48）succeeded，env9/MCP ready；17:49:02Z正式域名首页、家长入口、管理员入口及auth/config为200，匿名club API401，注册及邮箱验证配置仍true。e0bboVMX.js SHA256=79afa1fac2fff2532838447279bea668076caa59b40de85b15bd1d032e19f67c，与本地最终资源一致。
- Android最终构建/Lint/签名通过，APK SHA256=E11353EA9A7C704735699D45CEEA438A3384A85FA22426EF651DB5ADA04F119D；iOS仅sync及58文件ZIP，SHA256=AC21B0B0C96B06D805CA959E80CECBAA87B3F129B7B77AA4B0498B9FEAED7AAC。dist/APK/iOS静态资源逐字节一致；交付在本次会话outputs/parent-registration-release，8组浏览器报告在outputs/parent-registration-review。未真机安装、生成IPA或上架。本轮本机预览已停止。
- 原GitHub main重新核对为f89d75a，按既有明确授权正常快进推送本轮源码和验收说明，最终HEAD以Git远端验证为准；最后文档更新不重部署。

## 2026-11-11 概览记录范围与审批用途说明

- 用户要求普通用户不显示Record Review，并仅在Recently imported competition records看到My Skaters的记录。现在仅active管理员渲染资料核对卡；其他账号的最近记录由服务端按本人主页选手ID筛选后再取最新6条，客户端同时按当前主页选手过滤，无主页选手/无记录时显示空状态。个人页更换选手后重新读取，管理员保留全队记录。其他共享赛程与档案浏览权限不变。
- 已核查注册流程：新账号为club-viewer，创建pending membership claim，可立即访问共享官方赛程；批准申请才授予请求角色和已准入选手的私人关系，重新登录生效。已active且同角色的申请仍可补关系。拒绝申请不等于停用共享访问，停用账号需使用账号管理；管理员面板补齐中英文说明。本轮没有批准/拒绝任何真实申请或变更实际账号权限。
- 基线Git为25d4137，工作区初始干净；实时Sites查询为V44/public，原小时同步仍启用。20/20既有回归、Web类型、diff检查和官方生产构建通过；新增真实Worker/临时D1回归通过，验证先筛选后LIMIT、四种普通账号、空列表、切换选手与管理员全队记录。手机静态构建、10项检查及Android/iOS sync通过。浏览器覆盖五种角色和审批说明，最终部署和手机资源在完成后补记；首次开发预览reload超时，已改用生产预览；测试补齐临时数据主键、修正内嵌文本定位后复测。不更改schema、邮箱配置、站点范围或小时任务。
- 最终40个浏览器视图通过：Chrome/WebKit、320/1280px、中英文、viewer/parent/skater/coach/admin；检查管理员专属审核卡、本人记录、空状态、审批说明和无整页溢出。使用隔离API样本，不代表真实会员登录或真机验收；本机预览已停止。
- 运行源码b212e937d3bb891a5fac06718e5223c80c07a6c8，V45保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_385995dc1960819183eb5ab4b2a17ad7；部署appgdep_6af4a279e31081918462a341d2e420af于2026-11-11T17:14:45.536553Z（Toronto12:14）succeeded，env9/MCP ready。凭据到期后仅续期同一源仓库并正常完成同步/归档，复用已通过且运行源码未变的构建，不更改访问范围。
- 正式域名17:15:06Z只读验证：首页、概览、管理员入口页面HTTP200，匿名club API401；DCbhBNH4.js SHA256=27f3921050eb78031ddf18bace0a1c9b09f6c7ae09e940e6330972f5137040d1，EXmNB5YS.js SHA256=75e7da21229805b13dae62efe0250a62b34d3f57fe769c46152c3d7c8d583c3a，均与本地最终资源一致。没有操作真实申请或生产会员数据。
- Android编译、Lint及签名通过，APK SHA256=48174148B4C3E003DEC98E12A4928BB3885DFF091253B790F272377F5A5A4A7C；iOS仅sync和58文件ZIP，SHA256=9FA72000B1BCA8EA5D5F82D4052884C384754350901C354D01929E9FBA0A96D9。dist/APK/iOS静态资源逐字节核对通过，交付在本次会话outputs/home-records-release，浏览器报告在outputs/home-records-review；未真机安装、未生成IPA或上架。
- GitHub main本轮核对为25d4137；按既有明确授权正常快进推送本轮运行源码和最终说明，结果以Git远端校验为准。最后仅补文档不重复部署。

## 2026-11-11 首页公开报名过滤、已报名赛程与日期排序

- 用户明确首页两种显示条件：尚未列入本场名单且公开报名未截止；或My Skaters至少出现在Interim/正式名单中。补充确认以public registration截止为准。首页不再以缺失截止日期回退到比赛日期；仅显示可确认的public开放日前14天至截止日的提醒。已列入名单的选手不重复提示报名；同一家庭其他名单外选手仍可显示有效提醒。
- 首页和比赛中心都按比赛开始日期由近到远排序，不再以报名日期优先。首页已报名赛事直接复用官方类别/分组匹配，显示日期、组别时间、冰场与来源，组别待定时不声称确定时间。公告可补齐同一报名阶段的缺失截止日期，日历更新保留已核验的专属报名链接。
- 13组首页回归、20/20完整测试及Web类型通过。实际官网日历/网页读取Lake Superior（SO-325476，2027-01-08至10）：assigned为2026-11-05至09，public为11-10至12；专属Uplifter链接已在网页发现。用户明确public关闭才隐藏，因此不硬编码提前隐藏；后续线上重新同步按实际截止日期执行。
- 本轮重新读取Sites为V43/public、原小时同步任务启用，Git基线edad843且初始工作区干净。Chrome/WebKit、320/390/1280px、中英文三个首页入口36个视图通过，含公开截止/缺失隐藏、已报名不重复提醒、确定/待定赛程及首页/比赛中心排序；首次预览启动超时，确认本机HTTP200后正常复跑通过。最终官方生产构建及真实Worker/临时D1回归通过，含公开截止日期回传验证；上线和手机资源结果见下方。没有更改数据库schema、会员角色/关系、邮件、访问范围或现有小时任务。

- 最终运行源码59832305f531f8e5995cf40bc3fc1d914ece6f8f，V44保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_14898da7a6c08191953336b27c6381af，部署appgdep_6af49af631e481919c55bf1cbd4e1193于2026-11-11T16:42:42.050312Z（Toronto11:42）succeeded、env9/MCP ready。源码归档首次在Git索引刷新时发生临时锁冲突；确认锁已释放后仅重试官方助手提交/归档，复用已通过构建与Worker检查，无应用源码变更。
- 正式域名16:44:03Z只读验收：首页、概览、个人页200，匿名club API401；jgGHU0bG.js SHA256=77b6caffa5afcaf470be13fb00ab944cba25a84c4c39a91ecd02dc47d3119bf1，与本地构建相同。16:43:47Z重新同步38场日历；16:44:19Z重新读取Lake Superior，public截止2026-11-12、assigned截止11-09，专属Uplifter地址保留，participants=0、errors=[]。当前11月11日不硬编码提前隐藏，公开截止后且没有本人名单时隐藏。
- Android编译、Lint及签名通过，APK SHA256=373B50E6D7313D27C674B3EADB3AEC84A412F5184056B9AF439400B461A5BD4F；iOS仅sync及58文件ZIP，SHA256=E3860BDC3A727F8032284590DC68FA20886AF1F13CF7942E3123999876971436。13份静态资源在dist/APK/iOS一致；未真机安装、生成IPA或上架。交付在本次会话outputs/registration-filter-release，36视图报告在outputs/registration-filter-review。本地预览已停止。
- GitHub本轮只读核对main为edad843；按用户此前明确授权将运行源码和最终说明正常快进同步，最终HEAD以Git远端校验为准。最后仅补说明不重部署，不更改现有public范围、环境变量或小时任务。

## 2026-11-11 GitHub全量同步与iOS后续

- 用户确认尚无Mac和Apple Developer账号；本轮未购买服务、创建开发者账号、生成IPA或提交苹果商店。
- 用户在获知同名原仓库当前为public以及此前自动审批拒绝原因后，明确要求“之前的改动全部推送到远端”。重新只读核对仓库public、本人push/admin=true，远端main仍为4b770f5；按该明确授权正常快进推送到5253e14成功，包含8522f2c运行源码、7ddfe76验收文档与5253e14交接记录，没有强推或改可见性。
- 本次只补同步和授权记录，随后将此文档提交正常同步至同一GitHub main，最终HEAD以Git远端校验为准。工作区原先干净；不重建或重部署V43运行代码，不沿用旧状态冒充本轮实时部署查询。

## 2026-11-11 我的选手赛事与报名入口

- 基于用户指定4b770f5/V42实现四项需求：概览移除总数统计；会员首页、概览、个人赛程展示My Skaters相关的未来正式/Interim名单赛事；重复Starting Order顶部链接移除、保留类别顺序表；报名阶段开放日前14天至截止日展示类别匹配及SkateReg/Uplifter入口，各赛事有明确Skate Ontario详情外链。逻辑与解析范围见docs/home-events.md。
- 实际Niagara/Bowmanville两种Interim PDF解析547/372条，保留跨页类别与完整姓名安全匹配。网页/Announcement读取assigned/public日期，音乐截止日和不明确年份不作为报名日期。未来183天轮换第三场详情，保留每轮三场和原小时任务；不变更schema、账号/关系、邮件配置、访问范围。
- 已通过20个回归文件（含31组核心权限）、Web类型、10项native检查、Capacitor构建与Android/iOS sync；后来补充公告类别跨行与第二种Interim真实样本回归，最终构建/Worker结果见本节下方。Chrome/WebKit、320/390/1280px、中英文、三个首页入口36个隔离样本视图通过，手机静态入口漏载已有样式导致的WebKit320px溢出已修正。浏览器报告在本次会话outputs/home-events-review；不是生产用户登录/真机安装。
- 本轮重新读Sites为V42/public、原小时任务启用。GitHub工具核对同名原仓库当前visibility=public、push/admin=true；不更改可见性，后续正常同步同一仓库。本次上线、实际官网再同步、APK/iOS资源和Git结果见下方最终记录，不沿用V42作为本轮成功结论。

- 最终官方Sites生产构建及真实Worker/临时D1回归通过，运行源码8522f2c5aa24810654b0b7122204fb2f8038edf2；V43保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_592dfb93f5c8819198a99ebb03471a3e，部署appgdep_6af47a3816ac81919dfed5398073cbba于2026-11-11T14:22:58.894660Z（Toronto09:22）succeeded，env9/MCP ready。最终npm test为20/20，新增首页回归10组（含两份真实PDF）。
- 正式域名14:25:59Z只读HTTP验收：首页、概览、个人页200，匿名club API401；包含新首页文案的BzCzaVt2.js SHA256=aaeb62b140961f8baa7b3de4c1442b7dd545923163f4a5e963e1208c85fac9e6，与本地发布资源相同。实际官网日历重新同步38场；Niagara14:24:06Z导入547条/23位关联选手、无赛程，Bowmanville14:25:44Z导入372条/0位关联选手，Paris14:24:43Z网页及公告读取成功，三场errors均空。其他未支持来源不据此声称全部成功；本次未新增生产账号或修改私人关系。
- Android编译、Lint及签名通过，APK SHA256=E63A17AF6D68030CC68190B3BB242A44066019877B8732A5CB5D68898030D4C2；iOS仅sync和58文件ZIP，SHA256=73E33DE2817ADE4324AD3171E84052A130FD76EEE8ECF5208AFCC82F8A19BF41。13份客户端资源在dist/APK/iOS逐字节相同。交付在本次会话outputs/home-events-release，浏览器截图在outputs/home-events-review；未真机安装、未生成IPA或上架。
- Sites源已同步8522f2c。此前公开GitHub推送被自动审批以缺少公开披露授权拒绝，未绕过；用户随后明确授权“之前的改动全部推送到远端”，本轮已从4b770f5正常快进推送到5253e14。最终仅补同步说明并正常推送，不为文档重部署；最新结果见本文件首节。

## 2026-11-11 十位密码及重置入口

- 用户要求注册密码最低10位并开放密码重置。新共享password-policy用于Better Auth服务端、注册及重置输入框，范围10–128字符；登录继续兼容已有密码。登录页“忘记密码？”改为直接链接/reset-password；直接进入该页是申请邮箱链接表单，无token不再误报链接失效。明确错误/空token及服务端失效仍提示重新申请。
- 手机静态路由及原生本地链接支持/reset-password；邮件仍使用受信任HTTPS站点回跳，未扩大deep-link令牌支持或删除Origin保护。保留一小时、单次重置链接、请求限速、未知邮箱不泄露、重置后撤销旧会话；验证邮箱及私人权限规则不变。
- 31组隔离会员回归通过，包括9位注册/重置拒绝、10位成功、旧密码拒绝/新密码登录及会话撤销。Web类型、语言、13项member-client及10项native检查、Capacitor生产构建和Android/iOS sync通过。390px实际运行静态客户端样本：独立申请页、邮件申请提示、10位新密码成功、10位注册进入验证页通过；未创建生产测试账号、发送新测试邮件或改变真实用户密码。截图/样本捕获在outputs/2026-11-11/password-review。
- 官方Sites助手生产构建及临时D1真实Worker回归通过；源码3dd9233bf4c1b351f7067dd22621348e5ff653b3。V42版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_bd98d427a5ac8191bb3284a0f97af0c8，部署appgdep_6af469da646881919b9bdc3b6f6cf543于2026-11-11T13:13:11.560551Z（Toronto 08:13）succeeded，env9/MCP ready。没有更改环境变量、域名/访问范围、迁移或小时任务。
- 正式域名13:13:49Z只读HTTP验收：首页、/reset-password、auth/config为200，匿名club为401，邮件及注册配置true。B96awuvD.js与DFMLHxGU.js的10位政策资源SHA与本地最终构建相同，详见password-live-checks.json；实际手机浏览器确认重置申请表可用且不误报失效，注册密码/确认字段minlength均10。未发送新的真实测试邮件或修改任何真实密码。临时测试页和服务器已关闭。
- Android编译/Lint/签名通过，APK SHA256=789E93A901A41C8BCCA9D0F05EAFD7DFF6882EE39992F2F79C9865A67372C877；iOS仅sync及57文件ZIP，SHA256=FE749B57F3BC982B4FF6223367BD0AAB4BEC61C1989C0A6F362D94585165303B。13份dist/APK/iOS资源逐字节一致，客户端同3dd9233运行源码；未装真机、未生成IPA或上架。旧Android仍限制12位，需要安装新包；网站刷新即可。最后只补文档及正常同步GitHub，不重复部署；Sites远端运行源码为3dd9233，最终文档GitHub提交以Git结果为准。

## 2026-11-11 手机身份注册浏览器复核

- 用户要求实际运行手机端，比较不同注册身份的界面。本轮读取线上公开注册页，家长/选手姓名联想查Mike返回Mike Pochaev，教练first name查Jen可在下拉选择Jen Jackson；未提交生产注册或发送邮件。未重查部署工具，本轮不能作为V41部署状态的新快照。
- 实际运行当前capacitor/dist静态客户端；13份资源逐字节核对与已交付Android APK一致（APK SHA256仍为43DBA87226D3F11609DCDA894D34F410C178087BF9B5470DD54D410911F502FA）。以390×844浏览器视窗、隔离HTTP样本API分别提交parent/skater/coach，三次均显示验证邮箱页并移除密码表单；捕获请求确认前两者提交选手姓名，教练提交Bryce Davidson且skaterName为空。教练仅输入搜索文字、未选下拉时创建按钮禁用。
- 以样本已验证邮箱会话实际操作首次登录：parent/skater均到/workspace?view=personal，parent显示管理我的选手(1/4)，skater显示(1)；coach到/workspace?view=coach，Bryce匹配的2位选手在前，其他1位在后。全为本地样本，不代表真实邮箱验证、生产注册或真机安装测试；未更改任何真实账号/关系。
- 390px页面宽375、320px页面宽305，未见整页横向溢出。观察到身份选择位于密码/邮箱之后需要下滑；家长与选手仍共用说明，教练页副标题仍写“关联选手”，320px顶部返回链接挤成多行。本轮为测试，未改运行代码/部署；待后续界面调整。截图、三次捕获记录和报告在outputs/2026-11-11/registration-roles。临时浏览器页与本轮服务器已关闭。

## 2026-11-11 GitHub同步

- 用户明确要求“提交推送”。核对原GitHub main为508f4cfd7da3fefcfb9b39963a4089b8c223d39e，可正常快进；本轮9项既有提交、62个文件的手机赛程/Max、注册联想、家长管理和教练工作流更新已推送至9afd322199dc028e0125b1891fff1bd8a82807a4，并由ls-remote确认。没有强推、变更仓库可见性或纳入其他工作区既有PDF删除。
- 随后仅补本同步记录并提交推送，不修改运行代码、不重复部署或发信。线上仍以已验收V41运行源码43a7cdf为准；最终GitHub文档提交以本轮Git结果为准。Sites源码远端停在此前记录提交，后续站点修改按官方助手同步；不能混称两个远端已同步到同一文档HEAD。

## 2026-11-10 家长审批、四人上限与教练工作流

- 只读生产核对：四份membership申请仍pending，对应家长已active/parent，尚无私人关系；现有准入记录未覆盖这些申请选手。旧审批只允许pending/club-viewer，因此报“申请账号状态已变更”。本轮允许已启用且身份一致的家长完成审批；身份冲突/停用仍阻止，申请/角色/会话版本在事务内再次核对，重复审批409。缺准入时显示具体选手及准入引导，管理页可一键定位预填准入表。未代用户批准真实申请、准入或修改亲子关系。
- 家长自行添加、移除、更换主页选手，最多4位；满额直接更换以单次事务执行，后端按真实当前列表和版本校验，并发增加不会超过上限。管理员代改也限制4位，关联/邀请/审批的家长人数另有检查。家长只可编辑已批准亲子关系且在本人主页内的孩子教练标签，使用已有教练下拉选择；姓名、档案及其他孩子继续受保护，撤权/移除列表后立即禁止，写入有版本校验与审计。
- 教练注册可直接选自己的教练姓名，不再要求关联选手。邮箱验证后保持共享赛程范围，默认进入coach页；全部官方赛程可读，按教练标签匹配的孩子先显示。Jen Jackson或Bryce Davidson都匹配联合标签，Jennifer Jackson规范为Jen的比较键；显示原文保留。可隐藏其他教练选手，再多选其他教练以便代带，姓名筛选与导出使用同一结果。
- 教练在skater页用仅含本人姓名的下拉框添加自己，保留已有其他教练；不能冒填其他教练、改全局档案或由标签获得私人安排读写。新教练注册名存membership申请，旧账号可一次选择已有姓名并锁定；共享赛程姓名偏好存app_meta，未新增schema/迁移。管理员完整资料编辑及批量维护都改为可按first name搜索的教练下拉、多选标签，原批量粘贴、自动保存和冲突保护保留。
- 19/19功能回归已通过；新增临时D1用例覆盖已active家长待审核、缺准入/冲突/重复审批、四人上限、满额更换、并发第五人拒绝、父母越权/撤权/旧版本、无孩子教练注册、自添本人并保留其他标签、无私人权限升级。最后增量会员回归、Web类型及真实Worker均通过：无关联教练可读全队官方选手/赛事、本人分配、旧账号与原有私密边界，以及active家长一次审批成功。登记教练没有已分配选手时仍保留姓名；管理员全部教练下拉也包含这些姓名。家庭主页读取时同样最多4位，明确置顶优先，管理员后加关系不会把主页撑到5位；不删除原私人关系。
- 390px实际浏览器隔离样本验证家长4/4直接更换、first name过滤教练下拉并保存；Jen先显示2位、隐藏他人后2位、再勾Bryce后3位；skater页自添Jen保留Bryce；管理员姓名查询不触发保存，选择后自动保存；coach注册无选手字段。中英界面无整页溢出。截图在本会话outputs/2026-11-10/coach-review，全部为本地样本，未代登真实家长/教练、未发真实邮件或生产测试注册。域名、邮件、环境变量、已有小时同步未改变。
- V41最终运行源码43a7cdf43060c351b8747dea173008180648bda7，版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_eabde4c97db081918dfff83e3192cab6，部署appgdep_6af3f2ce7bb48191b1699d92b3e39bda于2026-11-11T04:45:14.808513Z（Toronto11月10日23:45）succeeded、env9/MCP ready。正式域名教练注册名单仅names/hasMore，3位含Jen/Bryce；首页200，匿名club/admin/coach-profile/parent-coach均401，跨域教练名单403，公开注册和验证仍开。BLIZ5DEL.js、D07qowqw.js、Dqf0HgB6.js、LXFdtuFh.js四个最终资源SHA与本地一致，详细值及时间见coach-live-checks.json；未调用生产注册、已认证写入或发信。
- 最终客户端基线b2f63d311f678a6797970041f5033a8ed3fdbd90；与最终43a7cdf差异仅服务端家庭偏好上限和其回归，不涉及客户端。Android编译/Lint/签名通过，APK SHA256=43DBA87226D3F11609DCDA894D34F410C178087BF9B5470DD54D410911F502FA；iOS sync/57文件构建资源ZIP SHA256=5DAAF4343AFB695E50019F17B275202B7D96F0978841E60FFBE5C071BE0EA31B。13份dist/APK/iOS资源逐字节相同且包含最终教练注册/本人分配/下拉/家庭更换。交付outputs/2026-11-10/coach-review，以coach-client-checks.json为准；未装真机、未生成IPA或上架。网站/PWA刷新，旧Android需安装新包。临时预览已核对自身PID关闭，源码同步Sites；GitHub未另推。后续仅补文档，不单独部署。

## 2026-11-10 注册姓名联想与家长管理

- 只读生产日志确认 Toronto 19:22–19:23 连续8次注册403，随后4次429；日志不含输入姓名，不能据此断言实际拼法。名单标准姓名为 Mike Pochaev，原流程精确匹配且匹配前扣8次/小时，拼写失败会耗尽额度。随后21:49已有以Mike为候选的家长账号完成注册并验证邮箱；未改该账号、密码或私人关系，候选关联不等于核验亲子身份。
- 新姓名框支持 first name、大小写、常见错拼和相邻字母互换，只返回最多8个姓名，必须主动选择标准姓名后创建账号，不自动模糊关联。查询60次/分钟、拼写检查40次/10分钟与有效姓名注册8次/小时分离；旧错误计数不再阻止正确姓名，429保留等待秒数及前端倒计时。保留公开注册/验证、旧账号兼容、专属邀请、原管理员恢复和同源保护。
- 管理页新增已注册家长列表、邮箱验证状态、按家长/邮箱/孩子搜索、主页选手增删及并发版本保护；复用选手编辑器新增/编辑选手和教练资料。主页偏好只控制共享赛程，角色、私人关系与教练账号授权不随之改变；家长自己的“管理我的选手”添加/移除入口完整保留。
- 本轮19/19功能脚本、Web类型通过。390px实际浏览器使用隔离样本验证错拼联想、明确选择、限流后恢复、管理员保存、教练编辑和家长自行增删；修复手机编辑弹窗超宽，当前362px/390px，无生产UI越界。截图在会话outputs/2026-11-10/registration-review，均标本地样本；未冒称真实家长登录/真机/邮件送达。未发真实邮件、未创建生产测试账号、无数据库迁移、未改域名/运行密钥/定时任务。
- 最终生产构建及真实Worker/临时D1回归通过：姓名联想只返回姓名、停注册/跨域/已使用邀请保护有效，管理员家长选手保存成功、旧版本409和非管理员403，家长随后自行增删成功且无私人关系升级。原账号/退出/官方PDF与Max周五记录回归继续通过。
- V40源码c90f3ff7df855477c0aa4ef1342fa135efd50d98，保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_42d7f5c20ef08191b8dd94dec245e3d4，部署appgdep_6af3e570c6b88191a01f897e0a3cbce2于2026-11-11T03:48:13.090600Z（Toronto 11月10日22:48）succeeded、env9/MCP ready。22:48正式域名输入Mike或mike procheav均返回仅姓名Mike Pochaev，公开注册/验证开启；首页200、匿名club/admin401、跨域姓名查询403。B6tI3Ula.js SHA256=0F8F599C1137DF814AE4A3FED1E21F653CBC07F8C0F3F98C817B3BA91C0265DC与最终构建一致；证明registration-live-checks.json，无真实注册或邮件。管理员真实登录画面未代验；入口open_in_codex返回queued。
- 22:50最终Android编译/Lint/签名通过，APK SHA256=165A999B0E323742FB13154E0B19BBE638EF4C1003E6A25111E83AE60BA10CB8；iOS sync/57文件构建资源ZIP SHA256=41C46873A8228F44626C8ABAE3E35EE283F7E9CF1948296E6238FC8619286961。13份静态资源跨dist/APK/iOS逐字节一致并包含新姓名和家长管理。交付本会话outputs/2026-11-10/registration-review，以registration-client-checks.json为最终证明；未装真机、未生成IPA或上架。原旧包需安装新APK；网站/PWA刷新。临时预览进程已按自身PID核对关闭。源码已同步Sites；GitHub未在本轮另行推送。后续仅补文档提交，不单独部署。

## 2026-11-10 手机关注与个人预计时间修复（V39已上线，Max已恢复）

- 最终V39运行源码d4ebc3c12952e37d7448fc8965b349ab646cf749，保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_3afdd06b16ec8191b66a4da77a7abdf8，部署appgdep_6af37c63b3a08191bbe0865f8b952c5a于2026-11-10T20:19:58.502841Z succeeded、env revision9/MCP ready。域名、公开访问、注册/邮件与既有自动任务保持；没有新发信、私人关系/教练修改或数据库迁移。
- 2026-11-10T20:20:33.041Z原HSC工具真实补同步确认Max已恢复周五2026-11-20 17:35–18:10 BLUE RINK，#2、热身1、uncertain=false；651参赛记录、40时段、57/61顺序文件仍有效，4份特殊格式待核对，未冒称全61成功。新官网Nov10原件完整复算Annie13:39/13:48、Shirley14:07/14:12、Sydney16:50/17:00（11月21日当地时间、预计热身/开滑）。Max共用正规/NQ时段不估算独占个人分钟，已有Starting Order并不代表官方公布了精确分钟。
- 正式域名最终CEP_rxp_.js SHA256=E473A530638F019459BA6C3491B1EC24392F77A3DFE986C79D2F71351CFADC6F，与本地构建一致；首页200、匿名club/results仍401。本会话outputs/2026-11-10/mobile-review内live-keswick-check.json、mobile-live-checks.json及latest-source-timing-check.json分别记录真实同步、正式资源及最新来源复算。浏览器排版/选择/显示检查均为隔离资料，未冒称生产账号登录或真机。
- 最终代码18/18功能脚本、Web类型、生产构建和真实Nov10原件Worker回归均通过。Android最终编译、Lint、签名/SDK验证通过，APK SHA256=EE578C1EEFABC54496DA347CDD7B32EF7D22006375CAEA751EE755B61936EF5B；手机静态资源同步与iOS交付证明见最终客户端记录。未装真机、未生成IPA或上架。源码已同步Sites，公开GitHub仍停在用户上一轮授权推送的508f4cf，未宣称本轮已推GitHub。
- 发布准备曾被自动审批认为携带上轮源码/归档会漏掉修改而拦截；核实官方site-workflow先检查当前工作树、提交/推送最新文件，再生成新archivePath后，去除上轮归档元数据并按相同官方流程完成，未用另一通道绕过。后续只补文档记录，不为记录再部署。
- 2026-11-10T20:23:57.3286801Z最终客户端证明：13份dist资源与APK及iOS公共资源逐字节一致，包含最终置顶/预计时间及新版类别匹配逻辑；APK EE578C1EEFABC54496DA347CDD7B32EF7D22006375CAEA751EE755B61936EF5B，iOS构建资源HSC-iOS-build-assets-mobile-review-V39.zip共57文件，SHA256=E5F5A887BB3BE038FC18313E1920FF08ED3CFE658CF9668C68A6EAA306CF86E8。以mobile-client-checks.json为最终证明，V37/V38中间包和记录不作为最终客户端交付。旧安装包需装最终APK才能更新本地JS；网站/PWA刷新读取新版本。临时预览进程已关闭，正式加油页open_in_codex返回queued，不冒称浏览器已显示或生产账号登录。

- V38源码bc4f3729e12625a838c77d810558870461d54504，保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_952741913f5c8191814ef4146410d021，部署appgdep_6af379afd9888191a206c7a1c5e1a310于2026-11-10T20:08:29.915154Z成功、env9/MCP ready。正式BeU2Wa_A.js SHA256=5DA4B5FB0DF995521E0317E3B3B39328FED2C375D5594274AA81DFDB665CE918，与本地构建逐字节一致。V38包含置顶、按钮说明及统一时间组件；后续Max兼容修复另行验收。
- 已查明Max真实缺失原因：2026-11-10T20:09:01.832Z线上正在读取新链接Kes-Schedule-NOV-10.pdf（SHA256=262407707F342D1B09779864ABFDB928085D8098DCBC547B407B3C0150A92B7C），不再是此前手工下载的Oct28版。新表把共用组别写为STAR 5 Men U10 / STAR 5 U10 Non-Qualifying，省略第二段Men；原匹配器未能把正规组从整段NQ标签中分开。Max报名、教练与原始Starting Order均正常，未退赛、未删记录。
- 新兼容只在斜线后明确重复相同STAR等级和相同年龄、节目口径时继承前段明确的Men/Women，不继承年龄/等级/NQ，不把U12/O12这种年龄备选拆开。不明重复类别不得把其NQ标签污染首个明确类别。保持原始官方标签，修复匹配而非伪改PDF。新增男女、不同年龄/等级拒绝以及新原件Worker回归。
- 共用正规/NQ时段仍不当作单个出场名单的完整时长，明确显示共用时段个人时间待确认；不为了消除pending而生成不可靠分钟。其他具备完整来源的项目继续统一显示预计热身/开滑；没有匹配顺序时改为“出场顺序待匹配”，不再推断官方未公布。正在验收最终网站和手机包。

- 第一阶段V37源码30a6c3f13dcb63d7f8dceb72457cd69ad20c368f，保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_2cfeb6ab11588191aa131593e51d5710，部署appgdep_6af3314aa7448191b6542c093f0356dd于2026-11-10T14:59:33.142618Z成功、env9/MCP ready。发布后2026-11-10T15:00:35.178Z确认Max仍在关联报名名单但未匹配时段，不能归因于未分配教练或仅缺出场信息。
- 用户追加要求已选朋友置顶，已按选中状态、姓名排序且保留搜索；浏览器实测取消/增选后已选项连续在顶部。From now改为Remaining groups/当天未结束，补充“仅当天进行中及未开始，赛前显示首日”的说明。关注页整场模式实际显示Annie13:39/13:48、Sydney16:50/17:00，均明确标预计。本地预览只含部分来源，并非全量生产验收；已向用户说明并关闭本地标签页。
- 将统一pending改为明确区分出场顺序未读取、热身分组待确认、组别时段待确认和个人估算待核对。添加官网当前Keswick赛程及Max原始出场PDF，隔离真实Worker完整导入已复现Max周五17:35–18:10 BLUE RINK、#2/热身1，说明本地原件及Worker代码可正确匹配。继续通过原管理员同步回执检查线上实际解析时段与来源哈希，未伪造补录。

- 用户反馈手机“今天给谁加油”标题换行、关注朋友默认0、个人页面仍显示待公布，以及Coach看不到Keswick周五Max Wang。家庭页手机标题和重新读取按钮改为上下排列，给标题完整宽度；320px中文及390px英文实测标题单行、页面无横向溢出。
- 本场默认关注参赛的俱乐部关联选手及官网明确Hamilton SC/Hamilton Skating Club选手，主页选手继续包含；用户可取消或增选其他参赛者。只在本账号/本场没有保存选择时应用默认值，明确保存的空数组也保留，不在刷新时重新勾回。选择仍在当前标签页；日历使用同一默认与保存值。隔离UI验证取消Max、增选Arthur后刷新保留，默认队友11位（仅本地夹具人数，非线上统计）。
- 新共享SessionTiming复用原coachTimingEstimate算法，个人赛程、选手档案、比赛关注、日历详情及教练对照显示相同预计热身/开滑；官方个人时间优先，信息不完整继续待公布，练习不伪造个人出场。没有修改官方时间、通知或集合时间。新增服务器渲染验证预计显示、官方时间优先和不完整来源拒绝估算。
- Coach默认包括未分配教练的选手；筛选生效时直接显示教练/日期/仅已分配的条件和本场清除按钮。最初按旧夹具误以为Max未分配，已读真实coach_assignments确认Jen Jackson/Bryce Davidson，hsc_admissions无覆盖，不改教练资料。官网新下载PDF确认Max #2、热身1，当前赛程本地解析仍为周五2026-11-20 17:35–18:10 BLUE RINK；共享正规/NQ时段不生成个人估算。
- 原HSC工具本轮2026-11-10T14:46:00.660Z补同步：651参赛记录、40时段、57/61顺序文件核对；旧回执仅返回带顺序的14行，未列Max，不能据此断言整条赛程消失。已扩充同一管理员同步回执为包括无顺序安排及关联名单预览，发布后再精确核对；未新增数据库读取接口或放宽权限。
- 18项功能脚本及Web类型通过；首次npm测试被沙箱spawn EPERM阻止，获本地隔离执行升级后18/18通过。手机尺寸检查用本机隔离资料，未登录生产账号或发送邮件；截图在本会话outputs/2026-11-10/mobile-review。正式构建、发布、Max线上核对和客户端交付待本轮最终记录补齐。

## 2026-11-10 V36 GitHub 提交推送完成

- 用户明确要求“提交并推送”。原工作区干净，修复及验收记录已提交为0db04f7、d7240c0；重新fetch确认原GitHub main为d7daa1a，可以正常快进。检查本次13个文件差异及diff --check通过后，正常推送main至d7240c05686c8c1a1af0d294ff9f3d992e0bed4c，ls-remote已独立确认一致。
- 本次包含PDF视觉热身分组、明确WD退赛跳号估算、相关回归及官方公开PDF夹具，没有强推、新分支、运行密钥或本地交付包上传。随后仅提交本条及交接状态记录；运行代码未改，不重复运行已通过的18项功能、类型、构建和Worker检查，也不重新部署或发送邮件。V36网站与客户端验收沿用下方带时间的记录，本轮未重新查询生产。

## 2026-11-10 PDF 版面热身分组修复（V36已上线）

- V36运行源码0db04f7ec9d19b69fac0005d1f2246914eaee733，保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_1c5ddd10c0748191b34daa67127bfa8c，部署appgdep_6af2bc93d10c8191b7f8dbebad2a9a60于2026-11-10T06:41:34.137147Z succeeded、env revision9、MCP ready。原站域名、public范围、注册/邮箱验证开关及既有账号兼容秘密配置保留，没有新发信或数据库迁移。
- 使用原HSC工具顺序补同步15轮，每轮至多四份。最后2026-11-10T06:53:47.172Z确认604条出场信息、57/61份已按新版本核对、4份特殊Level3/4仍待核对，651参赛记录及40组别时段保留，不报全量成功。线上preview已确认Fiora #1/热身1、Sydney #2/热身1、Annie #7/热身2、Shirley #11/热身3，个人官方时间仍null。
- 2026-11-10T06:54:09.1583376Z自定义域名实际送达含drawComplete/withdrawnCount的新客户端资源_next/static/chunks/BKkz6bET.js，SHA256与最终本地构建一致；首页200、匿名club/results仍401，公开注册/邮件投递配置仍true。本轮没有代登生产账号、发送邮件或把估算写成官方时间。
- Android新调试APK编译、Lint、签名及应用ID/SDK验证通过；iOS资源sync通过。Android/iOS/dist的13份静态资源逐字节一致，已确认含退赛估算代码。APK SHA256=2677B81B750C5D811E3F4A7937E668C7557ECB3172AC46C5AE0279CF7052C0DF；iOS资源zip SHA256=017AAB65C89D84BA1A98A4946C329C7F135335C1AA4F977A26D132CD40D935FF（57个文件）。交付位于本会话outputs/2026-11-10，未装真机、未构建IPA/上架；旧安装包需安装新版才能使用退赛估算逻辑，单纯刷新旧APK只能更新服务端资料。
- 实际补同步、正式资源校验及客户端资源证明分别在keswick-warmup-sync.json、warmup-live-checks.json、warmup-client-checks.json；四位真实来源复算在keswick-layout-time-check.json。Sites应用源码已同步；公开GitHub随后经用户明确授权完成推送，见上方记录。最终仅同步验收文档，不为文档变动重新部署。

- 用户指出Starting Order中的分隔就是热身组。重新核对原PDF版面及文字坐标确认：普通相邻选手基线间距14.25pt，热身组间距19.55pt；Sydney文件第5名之后分组，STAR7 15人文件第5/10名之后分组。此前只检查文字热身组列便认定官方没有提供分组，结论不完整，已纠正；下面只读诊断条目为历史判断。
- 为已验证的Skate Canada单页导出格式新增版面读取：核对#、Name、Club、Section、日期页脚、连续完整出场编号及一致字高/行距，按明确加大的块间空白顺序读取热身组；不按固定人数拆组，不把类别Group2当热身组2。文字明确热身组优先。异常间距、换行、不完整编号、不明格式和跨页边界不直接生成组号，官方个人时间继续保留原值。
- 单页连续名单作为该格式的一个块；Sydney十人表读为两组，#2为第1热身组。真实名单及赛程配合现有教练预计时间算法得到16:50热身/17:00开滑（预计值，非官方精确分钟）；15人样表读为三组。新增不等人数4/6分隔、缩放、明确文字覆盖和异常/缺项/分页拒绝回归。
- starting-draw解析器版本由2升至3，同哈希旧PDF也会重解析；优先升级HSC关联类别，成功后不重复占优先队列，失败文件继续轮转。进度仅把当前解析版本算已核对。Worker隔离用例新增同文件哈希的旧存档重解析验证。
- 进一步核对Annie/Shirley真实PDF发现#5退赛、末尾单列WD，因此活跃序号为1–4、6–16，视觉热身分块为4/5/6人。对已验证完整单页PDF保留drawComplete及明确WD/DNS数量；组号按版面读，已解释的退赛空号按实际活跃名单位置估算，不为退赛者补造出场。普通会员API保留该公开来源元数据；不明缺号、未核对完整性或真正漏人仍拒绝估算。新增原始STAR5 U10 Group2 PDF夹具及缺失/公共投影回归。
- 当前真实来源计算：Fiora热身组1、预计15:35/15:40；Sydney组1、16:50/17:00；Annie组2、13:39/13:48；Shirley组3、14:07/14:12（均2026-11-21 Green Rink，当地时间，热身/开滑预计值）。相关单项、变更后的18项功能脚本、Web类型、最终生产构建及Worker隔离验收均通过，含同哈希旧档重解析。最初版本还未处理WD，实际文件复核后补齐并重新验收；中间构建已取消，未将其当最终结果。最终发布及客户端交付结果见本节开头。

## 2026-11-10 Keswick 个人时间与热身组只读核对（历史，已由版面复核纠正）

- 用户随后指出昨天推送已有时间计算方法。补充核验确认PR6（d69c3df，58fd067/f640cbf）已包含在V35运行源码42d4679中，算法未丢失：coachTimingEstimate使用完整官方顺序，扣除热身和已公布休息后分配时段；但lib/coach-timing.ts开头在warmupGroup缺失时直接返回null。UI目前仅view=coach的展开详情调用，个人/赛事表仍显示官方字段。先前答复仅解释官方字段，遗漏预计时间层，不能据此前答复断言应用没有计算方法。
- 本次重新运行check-starting-order-api.mjs通过6组，复现Carson预计11:15热身/11:35开滑，以及热身组缺失、顺序不完整、重叠/范围不明时拒绝估算。Keswick当前文件缺热身分组，现有算法不覆盖这种输入。未扩展算法或改写官方字段，未重新部署；本条仍为本地诊断记录。
- 用户询问已有Starting Order为何个人出场时间与Warm-up Group仍待公布。直接重新下载官网Pre-Juvenile Women U11 Group2顺序PDF，SHA256与已验收夹具一致（B0ACA6225547B9B6FE6C98E3992BDBECC4D28C431E9583FA1CDF303DC758BF98），渲染目视确认仅#、Name、Club、Section四列；Sydney Mitchell为#2。另读取当前STAR7 Women O12 Group1 PDF，项目解析器分别返回10/15行，两个字段非空数均为0，并非本次漏读PDF里已存在的列。
- 官网当前链接的Keswick-schedule-OCT-28-1.pdf已目视确认：2026-11-21 Green Rink的Pre-Juvenile U11 Women Group2为16:50–17:50（当地时间），是整个参赛组时段；Starting Order标题的Group2是参赛类别分组，不能当成热身组编号，也不能由#2推算个人准确分钟。
- 定位界面club-app.tsx：缺少warmupGroup/individualTime时统一渲染“待公布”，不能区分官方未列出与尚未导入，文案容易误导。此次为诊断答复，未修改运行代码、生产数据或重新部署，未推算缺失字段；原客户端无需因本次只读核对重装。
- 原HSC状态工具显示Keswick已有651参赛记录/40组别时段，最近检查2026-11-10T04:59:54.732Z，赛程部分行仍待核对；此为工具返回快照。Sites只读表工具无法完整返回该单行的大payload，已停止该读取，不以部分响应冒称全量生产出场信息验收。
- 官方PDF渲染证据保存在本会话outputs/2026-11-10/keswick-start-order.png；本条为本地核对记录，未额外推送GitHub。

## 2026-11-10 GitHub 授权同步完成

- 用户明确回复“推送吧”，授权本次Keswick修复、注册兼容代码、官方公开测试夹具及验收记录推送原GitHub仓库。重新fetch原仓库main，远端为7b4db8198af507a2952003f78ef99f994d29dfc4，本地为85b106bce774a202538ac58ea50eb54f203e917b，工作区干净、三项提交可快进。
- 正常推送原仓库https://github.com/Sherrylikeke/hsc-skating-app.git的main成功，远端ls-remote已确认为85b106bce774a202538ac58ea50eb54f203e917b。未强推、新建分支或更改可见性；没有上传运行密钥、私人账号ID、会话链接或本地交付目录。
- 本轮随后仅补此条及交接状态文档记录，不改运行代码，不重跑已通过且输入未变的测试，不重新部署、修改运行配置或发送邮件。V35/注册开放/真实邮件送达沿用下方上轮带时间的验收记录，本轮未重新查询线上状态。此前“GitHub待授权/未推送”描述为历史阶段，已由本次明确授权及成功回执覆盖。

## 2026-11-09 公开注册已启用（23:49 Toronto）

- 用户明确授权官方Sites工具通过隐藏输入使用原站短期源码凭据发布兼容修复，并向所有者邮箱发送一封密码找回测试邮件。官方助手正常同步原仓库，源码42d4679f414518346806df26d48490caed42fb9d；未向公开GitHub推送。
- V35保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_0ad2997999ec8191a75c369d746ed1ea。首次部署appgdep_6af2a1973e688191944f4cd014b30c6c于2026-11-10T04:46:28.562820Z成功，env revision8：严格既有账号兼容名单秘密配置、邮件开启、普通注册false。复核四个密码账号及已消费邀请，只纳入一个既有未验证有效家长；账号ID未写源码/交接。
- 仅调用一次原站request-password-reset，2026-11-10T04:47:36.5518099Z HTTP200。Gmail限定收件人/发件地址/主题搜索确认邮件实际在INBOX，发件HSC Skating accounts@mail.memberportal.dev，主题Reset your HSC password / 重设 HSC 密码。未打开签名重设链接、修改密码、创建生产测试账号或读取无关邮件。
- 按既有开放授权设置HSC_PUBLIC_REGISTRATION_ENABLED=true，env revision9；同V35部署appgdep_6af2a22cf9d081919c14b3870f46e467于2026-11-10T04:48:52.446969Z succeeded、MCP ready，public范围及原域名保留。新用户仍需名单内姓名及真实邮箱验证，验证不授予私人角色或关系。
- 2026-11-10T04:49:52.1934431Z正式自定义域名验收：config的emailVerificationRequired/deliveryConfigured/registrationConfigured均true；首页、verify-email、reset-password为200，匿名club/results API仍401。核心27组、Web类型、构建及Worker隔离回归此前通过且运行代码未再修改；本轮真实送达已确认，未冒称新生产账号全流程或旧用户真实密码登录。
- 交付outputs/2026-11-09/public-registration-live.json、controlled-mail-request.json及DNS与公开注册进度.md。原客户端刷新服务端配置生效，无新原生包/真机/上架验收；未迁移数据库、改私人关系或新增自动任务。回退公开注册可设HSC_PUBLIC_REGISTRATION_ENABLED=false并重部署同保存版本；邮件异常再按需关闭邮件，保留兼容机制。

## 2026-11-09 DNS 添加后的注册兼容检查（历史准备）

- 用户完成Resend验证后，本轮已恢复Chrome连接并读取原域名详情：mail.memberportal.dev状态Verified，DKIM及两条发送CNAME均Verified，Enable Sending开启、Receiving关闭；域名验证事件显示Nov09 23:09。此前尚未确认Verified的记录为历史快照。Sites只读重查仍V34/public、运行配置revision7、邮箱验证false，普通注册键缺失；没有执行新部署或真实发信。
- 用户回复已添加DNS。Google公共DNS HTTPS查询已返回三条账户要求的记录：DKIM公开值一致、rsend.mail及send.mail的CNAME目标正确。本机解析器曾返回不存在，属于较早查询快照；尚未独立确认Resend后台Verified。浏览器调试连接报Debugger unattached，已请用户在原Resend域名页提交验证并回复结果；不使用桌面接管替代。
- 生产账号只读审查发现：四个密码账号中三个未验证，其中两个已有已消费专属邀请记录，另一个为既有有效家长。直接开启邮件会阻断后者登录，故先准备精确账号ID的兼容机制；私人账号ID只允许进入Sites秘密运行配置，不写源码或交接。
- 本地新增HSC_EMAIL_VERIFICATION_GRACE_USERS（JSON账号ID数组，至多20项，严格格式与精确匹配）；仅保留指定旧账号邮箱/用户名登录及共享赛程访问。未验证时投影为club-viewer/无私人角色，不改email_verified或数据库角色/关系，停用和撤销会话继续生效；新注册不享受例外。新代码尚未部署，该运行键尚未保存。
- 核心隔离回归27组、Web类型检查、官方生产构建及真实Worker/D1隔离回归均通过，外部发信0封；新增覆盖精确匹配、损坏配置拒绝、旧账号登录、私人接口拒绝、停用撤销及未验证状态保持。Worker继续覆盖原管理员/内测登录、共享赛程、私人写入拒绝、会话撤销和Keswick目录展开。构建首次被沙箱spawn EPERM阻断，获本地构建/隔离测试升级后通过；未传入任何真实凭据，未连接生产数据库。
- Sites官方源码助手接收原项目短期凭据被自动审批连续拒绝，理由是将活凭据传入沙箱外已运行终端缺少明确授权。已只读核实唯一接收进程为官方site-workflow.mjs、确切原项目参数及隐藏stdin，复核后仍拒绝；没有改用文件、argv、环境变量或其他传输绕过。等待用户明确允许该官方凭据传递和原站部署；公开GitHub新增内容仍未推送。
- 线上仍为V34、配置revision7：From已应用，邮箱验证false、普通注册关闭。本轮没有真实发信、生产账号修改、数据库迁移或新定时任务；不能将DNS存在等同邮件送达或注册已开放。

## 2026-11-09 Resend 登录后的发信域名准备

- 用户已完成Resend登录并要求继续开放注册。实际读取sherrylikeke账户的Domains为空，新建mail.memberportal.dev（North Virginia），未购买域名、订阅或新建账户。Enable Sending开启、Enable receiving关闭；仍处于DNS验证准备阶段，未确认Verified。
- Resend实际要求为TXT resend._domainkey.mail（账户生成的DKIM公开值），以及DNS-only CNAME rsend.mail→rsend.forge.rmta.net、send.mail→send.forge.rmta.net；并非旧文档示例中的MX/SPF记录。可选根域DMARC未改，网站CNAME及根域收信配置未动。精确记录已保存为本会话outputs/2026-11-09/Resend-DNS记录.md。
- Sites已安全保存HSC_EMAIL_FROM=HSC Skating <accounts@mail.memberportal.dev>，配置revision7。HSC_EMAIL_VERIFICATION_ENABLED仍false，HSC_PUBLIC_REGISTRATION_ENABLED仍缺失/关闭，没有真实发信、普通注册或伪验证。准备将同一V34保存版本应用到revision7，不为此改运行源码。
- 浏览器在打开Cloudflare时超时，随后浏览器连接恢复调用连续超时并重置，未能读取/修改Cloudflare DNS；不能把Add Domain成功冒称DNS生效。后续需要恢复浏览器连接或用户按已生成清单添加三条DNS，Resend验证通过后再进行受控真实邮件/验证流程及正式开放。原用户的开放授权继续有效，无需再次问是否要开放。
- 本机DNS只读查询三条名称均返回DNS name does not exist。V34同保存版本的配置部署appgdep_6af24e3b27108191bceba72b4d718268于2026-11-09 17:50:45 Toronto succeeded、env revision7、MCP ready，已应用发件地址但邮件和普通注册继续关闭。未生成新API密钥、未授权Resend自动修改Cloudflare、未发送真实邮件；最新Note仅在本地，仍不向公开GitHub推送。

## 2026-11-09 Keswick 出场顺序漏更与公开注册请求

- 用户反馈Keswick已公布Starting Order并要求开放公开注册。重新核对线上V33、public、原小时任务enabled；邮件配置revision6，RESEND_API_KEY存在、HSC_EMAIL_FROM缺失、HSC_EMAIL_VERIFICATION_ENABLED=false，普通注册仍关闭。用户此次已授权开放普通注册，但真实发信域名仍待配置；Resend浏览器当前停在登录页，已请用户完成登录，不能绕过邮箱验证或伪造验证状态。
- 实时同步记录显示Keswick SO-325449在2026-11-09 20:03:15Z检查过，错误为出场顺序格式待核对；并非自动任务未运行。官网赛事页的Start Orders/Results链接被归类start-order，旧逻辑只展开results汇总页，因而把目录HTML当单份顺序解析，未访问目录内61份PDF。
- 修复同时展开results/start-order非PDF汇总页；发现子出场文档后不再把父目录当单份顺序。首次优先HSC已匹配选手的报名PDF同类别顺序来源，规范www与裸域；每轮仍最多4份，按attemptedAt轮转，失败文件不会长期卡住队列。同步返回独立startingOrderFiles进度，避免部分导入冒称全量成功。原名单、历史赛程、人工教练安排和失败保留规则不变。
- 新增官方Keswick目录HTML和两份真实PDF夹具：Pre-Juvenile Women U11 Group2有10行，Sydney Mitchell官方#2；STAR7 Women O12 Group1有15行。两份均未明确列出热身组及个人时间，保持null。单元回归覆盖相关类别优先、失败轮转，Worker/D1回归覆盖混合标题目录展开61份、四份上限及Sydney顺序，生产发布和补同步结果待完成后补记。
- 本轮Web类型、18项功能脚本、官方生产构建及真实隔离Worker/D1回归全部通过。Keswick测试确认目录61份、首批4份且Sydney来源优先、#2正确、热身组/个人时间不伪造、失败后下一批不重复卡在原文件。改动仅服务端同步及测试，不需重建既有客户端；网页和客户端刷新同一API即可读取更新。
- V34（运行源码5a3b09a4a5e7b7166b7efe0db922ebb4c0900c95；保存版本appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_817ddab8088481919b5d4564c76c86ef）部署appgdep_6af237a8eca881918e53577b70954462于2026-11-09 16:14:26 Toronto返回succeeded、env revision6、MCP ready。保留原权限、邮件/注册关闭配置与每小时任务，无数据库迁移或客户端包重建。
- 通过原HSC工具依次补同步16轮，每轮不超过4份。最后核验2026-11-09T21:18:12.204Z：604条官方出场信息、57/61份核对通过、4份Level3/4特殊类别格式待核对，不报全量成功；651条原参赛记录、40个已识别组别时段及教练安排保留。线上预览已返回Fiora Dong #1、Sydney Mitchell #2、Annie Dong #7、Shirley Dong #11；原赛程PDF尚未支持/不完整行继续提示核对，出场PDF未列热身组/个人时间时仍为null。完整补同步结果在本会话outputs/2026-11-09/keswick-sync.json。
- 本次新修复、测试夹具及记录已同步Sites源仓库，但公开GitHub推送被自动审批拒绝：上次用户确认只覆盖上一份发布记录，新增payload需明确公开授权。未绕过拒绝，待用户确认本次新提交推送。公开注册已有本轮用户授权，但截至本次记录仍等待用户在Resend浏览器登录及验证实际发信域名；HSC_EMAIL_FROM仍缺失，没有发送邮件或开启注册。

## 2026-11-09 远端更新发布到网站与客户端

- 按用户要求将原 GitHub main 的 cd62767d310750738b98fd60e89634f44877bf66（PR #1–#7）发布到原 Sites 项目。当前连接可访问原项目及源码，已解决 11-08 会话中 NOT_FOUND 的访问限制；未另建站点、迁移 Worker/D1 或修改域名、public 范围、邮件/注册及小时任务。
- V33 保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_926e1591a8dc819197a68184004f646d，部署 appgdep_6af22ecad9508191b07b3a9a18b2a66a 于 2026-11-09 15:36:40 Toronto 返回 succeeded、env_set_revision=6、MCP ready。运行源码保持 cd62767，不为后续文档记账单独部署。
- 正式自定义域名匿名首页200、新版静态资源200且SHA256与本地构建一致、club API401；config实读deliveryConfigured=false、registrationConfigured=false。已请求在Codex浏览器面板打开正式网址（工具返回queued），不以面板排队当成浏览器验收。
- 全新 work/release-20261109 副本恢复仓库完整夹具，保留两个旧副本各13项未提交PDF删除。Web类型、18项功能脚本、官方生产构建及真实隔离Worker/D1回归通过。生产预览中的三款手机英中横竖屏月历12组、390px英中家庭赛程/账号导航2组通过；家庭脚本首次使用其默认5175端口失败，指定实际5173后通过，无运行代码修补。开发预览已停止。
- Capacitor静态构建、10项适配检查、Android/iOS资源同步通过。实际静态包配合模拟原生插件，Android/英文与iOS/中文的离线冷开/登录后断网共4组通过，不代表真机安装。13份静态资源在Android APK、iOS工程public和交接dist中逐字节一致，APK包含HSCSessionPlugin且没有远站server.url。
- Android沿用原便携JDK21、SDK36和调试签名，assembleDebug/lintDebug通过，Lint为0错误16警告；签名v2校验通过，appId=ca.hsc.skating、minSdk24、targetSdk36。沿用源码版本versionCode=1/versionName=1.0，调试包非商店发布。APK SHA256=f61b53912b478723409e314532d249d3d4321041f4be8970eaf1eef3394c3446。
- 用户交付目录为当前会话outputs/2026-11-09：Android APK、HSC-iOS-build-assets-cd62767.zip、release-checks.json与线上核验记录。iOS zip SHA256=9ebc7e0b5aba1196a739f64725a1c7cf2a84b076485078d412ae473a86d3ec87；包含预构建资源、iOS工程与npm锁文件，Mac执行npm ci、cap sync ios后用Xcode26+签名编译。Windows没有生成IPA、安装手机或上传商店；未新增Expo构建。
- Sites归档时Android并行构建生成了未忽略的.kotlin缓存，官方助手按一致性检查停止。只在该发布副本.git/info/exclude排除该缓存后原提交归档成功，缓存未入源码、未改变运行代码。GitHub仓库本轮保持已有public状态，无真实邮件发送、无生产资料/数据库迁移。

## 2026-11-08 账户、退出与注册反馈修复（本地已验收，待部署）

- GitHub [PR #7](https://github.com/Sherrylikeke/hsc-skating-app/pull/7) 审阅中复现并修复返回路径：从共享赛程进入，验证提示可在原页面切回登录并保留目标；HSC 会话过期后可以恢复到账户页；自动恢复会话和手动输入密码都能直接返回原赛程，不依赖会员首页的通知与教练要求。这些路径已加入浏览器回归。本 PR 不变更线上注册设置。
- 赛程、教练总表、名单和详情顶栏均可进账户。账户不依赖赛程或候选名单读取；按服务端有效身份区分管理员与普通账户，只有有效管理员可进管理中心。共享赛程链接登录后恢复原目的地。当前设备退出与撤销所有设备分别处理，同浏览器其他标签页会同步退出；原生端断网可清理本机登录和提醒，并说明服务器尚未确认。
- 普通注册完成后以可聚焦的结果取代表单。首次投递失败会说明账号已创建但仍待验证，可直接重发；中英文区分姓名不匹配、密码要求、限频、邀请期及配置读取失败。邮件停发时隐藏无效的重发和找回表单；已经签发且未过期的重设链接仍可使用一次。普通会员可看到自己的申请状态和主页选手保存结果；私人提醒和教练要求只列获批对象。
- 最终 Web 类型、18 项功能脚本、生产构建、真实隔离 Worker/D1 回归通过。Chromium 与 WebKit 分别实走普通账号及管理员从赛程链接登录、进入账户、跨标签退出、后退及刷新。三款手机浏览器模拟的英中横竖屏共 12 组通过；另在赛程延迟和报错时验证了 12 个页面场景仍可进入账户。损坏临时名单不会阻断账户；单设备退出保留其他设备，全部撤销不影响其他账号。用捕获式发信完成注册、未验证登录、验证、重发和改密，也覆盖首封拒收及停发。截图在本机忽略目录 `work/account-registration-fixes`、`work/signup-audit-20261108`，不含生产凭据。
- Capacitor 静态构建、10 项适配检查和 Android/iOS 资源同步完成。加载实际静态包，模拟 Android/iOS 原生插件的离线冷开、已登录后断网共 4 组通过；包括远端撤销失败时的本机凭据和提醒清理，以及重新联网不带旧令牌。复验入口：`node scripts/check-capacitor-account-browser.mjs`。未在真机安装或验证真实邮件送达。
- 本轮线上只读检查：正式域名首页 HTTP 200，匿名赛程 API 为 401，公开注册和邮件投递配置均为关闭。原 Sites 项目及其源码访问均返回 `Sites project not found`，未发布本次修复，未调整注册开关；生产版本、小时同步状态及真实邮箱送达仍待核验。

## 2026-11-08 开放注册前的网页体验验收

- 验收版本为 `main d69c3df`。正式域名匿名首页、验证页和密码重设页为 HTTP 200，赛程与成绩 API 为 401。`/api/auth/config` 实测 `deliveryConfigured=false`、`registrationConfigured=false`。访客注册显示邀请制，页脚仍称站点仅所有者可访问，重发与找回表单仍可操作。Sites 查询原项目返回 `Sites project not found`，生产版本及小时任务运行状态未核实。本轮未更改运行代码、生产开关或发送真实邮件。
- 隔离生产构建、临时 D1 与捕获式邮件下，Chromium 英中及 WebKit 中文实走普通注册、未验证登录被拒、签名链接验证、首次进入个人赛程、重发、密码找回、旧密码与重复使用重设链接被拒。隔离模拟还覆盖两种邮件／注册关闭配置、邮件商拒收和注册配置读取失败。Web 类型、18 个功能脚本、生产构建及本地 Worker 权限回归通过。家长多孩、关注偏好、教练总表、日历、观赛、返回／刷新、成绩与管理员编辑均使用隔离资料，登录后共 34 组设备／语言／角色场景。实体手机、真人读屏与真实邮件送达待测。
- 开放前优先修复：注册成功后以可见、可聚焦的「请检查邮箱」取代旧表单。首次投递遇到模拟邮件商 503 时，账号已建立且未验证，注册仍回 200；应给出明确重发入口，并区分服务失败与限频。表单还需提示密码至少 12 字符、修正姓名时保留其他输入，并改善主按钮悬停时白字与浅底的对比（实测 1.11∶1）。注册配置加载失败与邀请期目前显示相同说明。
- 后续体验项包括未验证用户名登录的中文及重发入口，失效重设链接的重复表单，申请审核进度，按编号添加选手后的反馈，以及私人提醒／教练要求只列出获批关联的选手。两种私人操作均会拒绝仅在主页关注的对象，服务端权限检查生效。逐步复现、17 张可放大截图见本工作区 `work/signup-audit-20261108/registration-ux-audit.html`。建议先修复注册反馈和投递恢复，再用获授权收件箱验证真实邮件与链接。

## 2026-11-08 教练赛程的预计热身与开滑

- Coach 总表展开一位选手的比赛详情后，中英文均分行显示预计上冰热身和预计开滑。逐时段使用完整官方出场顺序，扣除各热身组和已列明的同冰面休息后，将剩余时间平均分配给该时段的参赛者。赛事公布的热身长度优先，其次采用 [Skate Canada 竞赛规则 §3.9](https://info.skatecanada.ca/index.php/en-ca/rules-of-sport/54-competitions.html)。官方个人时间优先显示，提醒、教练集合时间与 CSV 继续使用原有数据。共享／轮转、出场名单不完整或无法确认对应时段时，详情显示待定。
- Carson 的 Pre-Novice Short 官方样本 #19（热身组 4）复算为预计 11:15 热身、11:35 开滑，下一组 #21 为 11:45／11:50。覆盖 STAR 仅写级别的赛程、旧存档、赛事热身覆盖规则、跨组、浇冰及缺项。Web 类型、18 个功能脚本、生产构建、隔离 Worker/D1 回归通过。以隔离 API 和本地生产包完成 Chromium（390/1280px）、WebKit（390px）中英文验收，核对收起／展开、官方时间替换与缺资料时的显示。截图在忽略目录 `work/coach-timing`。
- 本地验收时查询原 Sites 项目和源码凭据均返回 `Sites project not found`；正式域名首页 HTTP 200、匿名 club API 401。新功能待有原项目访问权的账号部署，生产版本及小时同步状态未能核实。
- 已按用户要求推送原 GitHub 并开 [PR #6](https://github.com/Sherrylikeke/hsc-skating-app/pull/6)。审阅时复现了两个时段列出相同出场编号时产生两份个人预估的问题；现对相同或交叠编号区间保留待定，加入完整重叠和部分重叠两项回归。

## 2026-11-08 PR #5 手机浏览器检查修复

- `Web regression #11` 的 `mobile-browser` 在搜索 `Guest Club` 后立即读取复选框数量，偶发读到尚未完成 details toggle / React 更新的空列表。隔离浏览器将 toggle 事件延后 250 毫秒可复现同样的 `0 !== 1`；改为等待筛选结果达到预期数量后，原断言与具体选手选择继续执行，相同延迟下中英文均通过。
- 本轮只修改浏览器回归脚本和项目记录，运行代码及会员数据不变。Web 类型、18 个功能回归通过；按 CI 顺序复跑横竖屏交互 12 组、观赛 6 组、月历 12 组和 390 px 个人赛程中英文 2 组，均通过。浏览器使用 Chromium / WebKit 与隔离资料。
- 修复提交 `0f0d442` 已推送原 [PR #5](https://github.com/Sherrylikeke/hsc-skating-app/pull/5)。[Web regression #12](https://github.com/Sherrylikeke/hsc-skating-app/actions/runs/42538262136) 的 `regression`、`dependencies`、`mobile-browser` 三项全部通过后，于 Toronto 2026-11-08 合并为 `f556627`；本地 `main` 已快进同步且 `HEAD...origin/main` 为 `0 0`。本条结果补记仅为文档，不另部署生产。
- 本轮重新查询 Sites 原项目仍返回 `NOT_FOUND`；正式域名首页 HTTP 200、匿名 club API 401。未部署，生产版本和小时同步状态仍待有项目访问权的账号核实；实体手机待验收。

## 2026-11-08 网页返回导航

- 复现了家长从单个孩子的赛程进入选手档案，点击页内返回却落到全队名单的问题。现在选手与赛事详情按实际来源返回，个人赛程、名单、教练总表及本场观赛筛选随本账号的浏览器历史项恢复。观赛与月历之间可往返，会员首页的通知、要求和提醒支持后退、前进及刷新。直接打开详情有站内列表入口。
- 主验收使用隔离资料，在 Chromium 和 WebKit 复走单人筛选、档案、返回、前进和刷新；另验会员首页来源、深链接和受限标签。三款手机浏览器模拟的月历和横竖屏交互各 12 组通过，本地生产构建观赛往返 6 组通过。Web 类型、18 个功能脚本、生产构建及隔离 Worker/D1 回归通过。复验见 `scripts/check-family-schedule-browser.mjs` 和 `scripts/check-event-watch-browser.mjs`。
- 本次线上只读检查为正式域名首页 HTTP 200、匿名 club API 401。当前 Sites 连接查询原项目及版本返回 `Sites project not found`，未部署，生产版本及小时同步状态待有项目访问权的账号核实。实际 GitHub 远端为 `origin`，仓库当前为 public，本轮修复保存在本地。实体手机尚待验收。

## 2026-11-08 家长赛程月历与单日时间轴

- 会员首页、个人赛程和本场观赛可打开日历。FullCalendar Standard 的 React 版 7.1.4 按需加载，月历按比赛当地日期汇总主页选手和本场临时关注的朋友。比赛只有报名、时间或日期尚待确认时单列，不占用确定时段。
- 单日时间轴标出不同主页选手的官方组别重叠分钟数。切换冰面可查看朋友的组别和已公布的个人出场时间；同名冰面按场馆区分。浏览器后退、刷新与返回月历可恢复相应日期。沿用既有账号、赛事和标签页的临时关注范围。
- 手机验收从 11 月 8 日打开月历，点 11 月 14 日，核对 13:20–13:35 重叠 15 分钟，再切换 Blue 查看 Nora Lin。三款设备的中英文横竖屏共 12 组浏览器模拟通过，测试数据隔离。复验为 `node scripts/check-family-calendar-browser.mjs`；PR 工作流保存月历、重叠与冰面筛选截图。
- Web 类型、18 个功能回归、生产构建、隔离 Worker/D1 和完整 Web 锁文件审计通过。正式域名首页本轮 HTTP 200。本轮以未合并 PR 交付，未部署生产版本，实时同步和实体手机未验收。

## 2026-11-08 家长本场观赛与教练重叠对照

- 会员首页、个人赛程及赛事详情提供观赛入口。「从现在看」显示比赛当地这一天进行中和接下来的组别，可切换冰面或查看整场比赛。主页选手自动列入，另可从本场官方名单关注朋友。临时选择按会员、赛事保存在当前标签页，刷新可恢复。未关联俱乐部档案的参赛者也可选择，同名无法区分时保留候选时段。
- 教练日表支持点开重叠提示，对照双方的选手、冰面、组别时间、官方序号、热身组及已公布的个人时间。时段按实际时区计算交集，排除候选、仅首尾相接及同一选手的安排。
- Web 类型、17 个功能脚本、生产构建与隔离 Worker/D1 通过。三款目标手机用中英文在开发预览和本地生产构建各走通 6 组新流程，覆盖两个孩子、三位朋友、两块冰面、跨账号及跨比赛隔离。首条完整观赛安排在底部导航之上。原家庭浏览流程 12 组、三机型导航与横竖屏交互 12 组通过。复验入口为 `node scripts/check-event-watch-browser.mjs`。
- 正式域名首页本轮返回 HTTP 200。Sites 连接器查询原项目返回 `Sites project not found`；线上部署、实时同步状态和实体手机仍待验收。

## 2026-11-08 手机网页适配与交互

- 家长赛程与手机适配提交至原仓库 [PR #2](https://github.com/Sherrylikeke/hsc-skating-app/pull/2)。教练表长姓名、项目、教练及赛事名可换行，手机赛事列表改为单列，横屏侧栏保留一套导航标签并可滚动。
- 个人、教练及成绩筛选器在手机上共用可滚动的选择窗口。打开时聚焦当前选项，点击搜索才进入文本输入。支持选择、关闭、遮罩、Esc 和键盘导航。概览可在刷新及浏览器后退时恢复，重复点当前页不会堆积历史；普通会员页面移除了会跳回登录页的管理员维护链接。
- 新回归 `node scripts/check-device-interactions-browser.mjs` 使用 Playwright 1.64.1 的设备预设、固定比赛日和隔离资料。iPhone 17 Pro、Z Flip6 展开内屏、17 Pro Max 的竖屏网页视口分别为 402×681、360×804、440×763 CSS px；横屏分别为 756×352、828×308、838×390。中英文逐项验证长标题、选择器、导航、详情、重置和 CSV 下载，PR 加入 `mobile-browser` 检查。
- 正式域名首页本轮返回 HTTP 200，Sites 查询原项目返回 `Sites project not found`。此轮交付到 GitHub，实体机系统键盘、生产部署与实时同步状态待核实。

## 2026-11-08 双孩子家长查赛程

- 基于 `main` 的 `ddf69a5`。首页首屏可直接进入“我的全部”，按需展开选手管理。个人赛程先列正在进行和接下来的已确认安排，另列候选时段，已结束的安排可展开查看。切换单人、全队、队友档案和返回均保留主页选择。
- 到场参考取比赛当地已确认的组别开始时间减 60 分钟。更早或同时的教练集合直接显示；个人出场时间取官方记录。候选时段不推算到场时间。日期跨午夜及夏令时断点纳入功能回归。
- 使用隔离数据复走相同流程。390 × 844 中文 Chromium 中，首页赛程入口距页顶从 892 px 降至 289 px，首条安排从 1077 px 降至 401 px。复验脚本 `node scripts/check-family-schedule-browser.mjs` 使用与现有手机回归相同的本地预览和浏览器配置。原图和对照位于本机忽略目录 `work/family-schedule/`。
- 本地验证通过 Web 类型、16 个功能脚本、生产构建及临时 D1 Worker 回归，构建有 Vinext/RSC sourcemap 警告。双孩子流程覆盖 Chromium、WebKit，各跑 320、390、1280 px 中英文共 12 组，另复跑原有 60 个浏览器视图。
- 本轮核对时正式域名首页响应 HTTP 200。Sites 连接查询原项目返回 `Sites project not found`；本次修复仅在本地验收，生产版本、同步状态和真机体验仍待核实。

## 2026-11-08 状态审计

**后续 Web 修复（11-08）**：已更新 Web 锁文件，生产依赖告警 10 → 0，完整依赖告警 34 → 0。解析器回归已直接验证同一份 PDF 由旧版 v3 重新解析为 v4；26 组会员检查通过。PR 工作流定义了类型、16 个功能脚本、生产构建、隔离 Worker/D1 和完整锁文件审计。Chromium/WebKit 的 60 个隔离视图通过。Worker 兼容日期明确保持 2026-05-15，保留原有绑定；此次本地验证未部署，Sites 连接查询原项目仍返回 `NOT_FOUND`。依赖选型及工具链适配详见 [Web 依赖修复记录](web-security-review.md)。以下为修复前的审计快照。

- **GitHub 与资料公开范围**：GitHub connector 确认原仓库当前为 `public`，当前协作者可推送、无管理员权限。公开主线包含 108 位候选选手、999 条历史成绩，以及含 31 条非空教练分配的名单备份。应由所有者核实适合公开的资料范围，评估当前文件、历史提交与已有副本；应用的登录限制不覆盖 Git 中的副本。
- **线上入口**：自定义域名与原 Sites 域名首页 HTTPS 200；自定义域名重设密码页 200，匿名 club/results API 均为 401。公开认证配置返回 `deliveryConfigured=false`、`registrationConfigured=false`，普通自助注册及通过应用发送找回邮件尚不可用。本次没有使用真实会员身份或发送邮件。
- **匿名个人信息复核（11-08）**：无 Cookie 或授权头访问正式首页，页面正文未匹配到核对的名单姓名，但浏览器自动加载的翻译和示例文案包含一位选手的全名及训练地点、一位选手的名字和两位教练的全名。另查工作区、教练入口、验证与重设页，匿名响应中也加载了相关文案；抽查六个会员资料接口均为 401。匿名读取 GitHub 主线另确认名单、历史记录、教练备份和源码中的管理员联系邮箱均可访问。未在本记录复制姓名或邮箱；待处理公开文案及仓库资料范围。
- **风险判断**：用户确认选手与教练信息已有公开来源。999 条历史记录均带来源链接（含成绩、参赛和选手资料），赛事方也公开发布名单与出场顺序；集中整理提高了检索便利性，公开姓名和赛果的新增隐私风险低。107 份历史选手档案中有 106 份的现会员状态标为“待 HSC 确认”。31 条非空教练分配来自登录后的编辑器备份，未附逐项来源；只需核实这些具体配对是否也已公开，以及管理员邮箱是否用于对外联系。会员账号、家长关系、私人集合时间和备注继续按批准关系保护。
- **部署与同步**：当前 Sites 连接对项目及原部署返回 `NOT_FOUND`。最后有部署记录的是 11-04 V32（源码 `0570d3e`）；GitHub `main` 为 `a4a6265`，两提交之间仅有文档差异。本次未取得当前生产版本、Worker 日志、小时同步最近成功时间或生产备份恢复证据。
- **Web 验证**：类型检查、生产构建及 16 个非浏览器回归脚本中的 15 个通过。原版 `check-members.mjs:374` 仍期望 `schedule-bands-3`，实际解析器使用 `schedule-bands-4`；只在内存中校正该断言后，26 组检查通过。另在实际 workerd 和临时 D1 验证了管理员关联、邀请单次使用、共享赛程与私人写入隔离、官方文件导入。Chromium、WebKit 各 30 个隔离视图通过，覆盖中英文布局、成绩筛选与横向评分表、选手编辑保存及失败重试。
- **依赖与移动端**：按各自锁文件运行 `npm audit --omit=dev`。Web 10 项（1 严重、3 高、6 中；严重项为 Next），Capacitor 0 项，保留的 Expo 13 项（3 高、9 中、1 低）。`mobile/capacitor` 的 `840d070` 已通过静态生产构建、10 组客户端回归及 Android/iOS sync；本次未编译原生包或进行真机验收。
- **Web 告警复核**：本地生产构建未打包 Next、Sharp、source-map-js 或根 Zod，认证使用已修复的 Zod 4.6.7。完整锁文件另报高危的 React 服务端组件 19.2.6 确实进入 Worker；构建未启用 Server Actions，也未打包其执行模块。已记录逐包证据、适用边界及补丁顺序，见 [Web 依赖审计](web-security-review.md)。
- **待办顺序**：优先验证 React 三包兼容补丁、Next 与 Sharp 更新并保持会员私人资料隔离；核对教练配对的公开依据、管理员联系邮箱用途及候选名单的标识。修复原版回归断言，由有 Sites 项目访问权的账号核实运行版本、同步与恢复能力，再完成真实发信验收。公开赛果本身不作为开放普通注册的阻塞项。此次审计仅在本地更新项目记录。

## 项目入口与历史阶段记录

- 网站：https://hsc-coach-roster.sherrylikeke.chatgpt.site/
- 原私人仓库：https://github.com/Sherrylikeke/hsc-skating-app.git
- Sites 项目：`appgprj_6ad76ca2dba481919ba883865cbd5a0d`。
- 网页 `main` 优先；手机原生开发留在 `mobile/capacitor`，不因网页验收宣称 APK 同步完成。
- 2026-10-29 已核验线上 V26 部署成功；运行源码提交 `c1728f7156996bb21d4e27698fe848e072256c3c`，运行配置 revision 5。其后仅更新此 Note 的文档提交不另部署，不能把文档提交误认为运行版本。此前 V21 运行源码为 `da6c427c2ecf7be7a92efab3fd954b3eff848b09`。
- 网站外层已切换 public（access revision 4），公开登录/受邀注册入口；原 owner、4 位 external viewer、0 个组和 0 位额外编辑保留。仅指定四份邀请可免邮箱验证注册；匿名不能读取会员数据或写入。
- 2026-10-25 首轮网页版只读测试已完成；2026-10-26 用户授权的开放前第一步已完成 API 诊断隔离和失配回归修复，V20 同范围私人发布，仍保留站主访问范围。

## 已完成功能

- 邮箱或用户名/密码登录、Better Auth，会话、实际角色及批准关系由服务端检查；保留原管理员恢复路径。
- 家长多孩子、选手多教练、撤权/停用、按账号保存多人主页偏好；主页选择不授予私人权限。
- 团队官方赛程、个人安排、教练集合与备注、历史成绩及官方来源链接。
- 教练总表按比赛、教练、日期、已分配状态筛选；CSV 使用同一筛选结果。
- 历史趋势每次只显示一个大类别，不混合全部类别；Group/NQ 等展示归并但原始数据保留。
- 同一选手、同一自然年、同项目且只有一个明确 PreJu 年龄时，将未标年龄记录并入该年龄；冲突或跨年不猜测。
- `/coaches` 维护页和 API 限有效管理员，具有返回教练总表、返回主页入口。
- 官网来源读取/解析、数据库存档、修订检测、失败保留旧资料；提醒 outbox、版本、去重和重试。
- 最近 V18：20 组权限回归、相关历史/教练筛选/语言/类型/构建及浏览器检查通过；不等于本轮重跑或全站负载验收。

## 技术栈与部署

| 层级 | 实现 |
| --- | --- |
| 前端 | TypeScript 5.9.3、React 19.2.6、Tailwind 4.2.1、自定义 SVG 成绩图 |
| 路由/构建 | Next 16.3.4 路由体系，Vinext 1.0.0-beta.5 + Vite 8.0.13 |
| 后端 | Sites 管理的 Cloudflare Worker，`app/api/`、`app/mcp/route.ts` |
| 数据库 | D1 / SQLite，绑定 `DB`，Drizzle ORM 0.45.2，增量 SQL 迁移；R2 未启用 |
| 认证 | Better Auth 1.7.12、服务端角色与关系、同源/CSRF 保护 |
| 解析 | 官方 HTML + unpdf 1.9.1 文本 PDF；格式识别失败不推测 |
| 手机 | Capacitor 8.5.3 静态客户端、原生安全存储；原 Expo 工程保留 |

当前没有迁到个人 Cloudflare；CPU、真实账单、容量、固定地域及备份恢复演练均未确认。构建占位 database_id 不是生产数据库编号。

## Worker / 官网同步快照

查询日期：2026-10-24。线上 MCP 同步状态读取成功；最近 60 分钟错误日志查询返回 0 条，仅代表这个窗口，不证明全站无故障。

- 既有每小时同步任务 `Automation_a2b3ae8946b48191937bd484365e1ec2` 已启用。不重复创建，不恢复已删除的 `hsc` heartbeat。
- 最近日历成功：2026-10-24 17:59 Toronto；最近来源尝试约 18:00。
- 日历 39 场；详细检查范围是未来 45 天最近三场，不是 39 场名单/赛程全部导入。
- November Sectionals：官方名单已读取，88 个组别时段。
- Adult Event：报名 PDF 67/67 核对，赛程因 END/冰场/续表头识别问题仍待核对。
- Keswick：报名 PDF 30/58 核对、28 份待处理或人工核对，40 个明确组别时段。多份报 `Invalid PDF structure`，不能承诺下一批全部成功；仍有未支持类别/起止不明确行。
- 数据链路：官网 → Worker 获取与解析 → D1 存档 → 网页重新读取。不是实时镜像；普通会员刷新不触发官网抓取。
- 每场每轮最多 4 份报名 PDF；失败保留旧资料。个人出场、Starting Order、Warm-up Group 只采用官方明确数据。

## 早期待办记录（本次优先顺序见 2026-11-08 审计）

1. 官方导入：调查 Keswick PDF 失败，支持 Adult 赛程，补齐待处理类别；Skate Canada 自动同步尚未实现。
2. 安全依赖：此前审计 9 项（critical 1 / high 2 / moderate 6）；2026-10-25 首轮测试向 npm 官方 registry 重审当前依赖树返回 0 项。未修改依赖，也未逐一追溯旧公告，不宣称已实施修复或全部安全。
3. 真实邮件：2026-10-27 已将仅发送权限的 Resend 密钥加密存入 Sites，并在 V20 应用运行配置 revision 2；验证开关为 `false`，发件域名与 `HSC_EMAIL_FROM` 尚未配置。自助注册暂停，旧登录保留；获授权的单封自用测试已被 API 接受，Resend 显示 Delivered，尚非应用完整验证验收。Resend 适配、一小时验证、重发/过期界面已有，不在 Note/聊天保存密钥值。域名购买与新增真实发送另需明确授权。
4. 公开运行：先做未登录/普通会员/教练/管理员边界、手机尺寸、错误处理、访问入口和敏感信息暴露测试；再决策开放范围，不把“开始测试”当作立即对互联网公开。
5. 通知：真实邮件、Web Push 未接通；站内 outbox 不代表关闭网页后必达。
6. 手机：Android 调试构建检查点已有；私人站点外层 HTML 401 仍阻挡独立原生 API 路径。不得嵌入服务令牌或删除 CORS/CSRF 来绕过。完整真机、发布签名、iOS 编译、上架未完成。
7. 运维：负载、长期监控、容量、备份恢复及故障演练仍需单独验证。

## 本轮变更与验收

- 比赛主内容移除原始错误、文件名、批次进度与检查时间；保留简短待确认提示和官网链接。
- 普通用户不渲染来源诊断 Reference；有效管理员在底部默认收起区查看完整诊断。仅调整展示，不宣称 API 字段已额外脱敏。
- 本轮通过：诊断组件渲染/角色回归 4 组、官网同步客户端 7 组、权限核心回归 20 组、语言检查、Web TypeScript、Git diff 检查及官方生产构建。均未创建生产测试用户、未发送真实邮件；构建仍有原 CSS 重名及路由分类提示。
- V19 部署：`appgdep_6add49cac8a08191a26e64a3e2ba647e`，2026-10-24 20:14 Toronto，返回 `succeeded`。首次归档上传网络响应失败，复核未保存新版本后以同一归档重试成功，没有重复部署。
- 浏览器验收限制：发布后重新加载与重新连接均超时，尚未完成 V19 线上视觉截图与交互确认。组件隔离渲染和部署成功不能替代这一项。此前旧页面状态已确认存在用户截图中的诊断长列表。
- 独立“网页版公开运行测试”会话先做隔离测试和只读线上检查，覆盖匿名/会员/教练/管理员、登录/注册、资料隔离、诊断可见性、比赛筛选、手机尺寸与错误流程。第一轮只交付测试报告，不修改主线源码/共享 Note，避免与当前交付并行写入；后续按 AGENTS 维护此 Note。生产写入、真实邮件或扩大访问范围前单独确认具体影响。
- 测试会话 `01a1706c-ceb8-7f32-b4e4-7b90ff40d1c3` 后续已恢复并于 2026-10-25 完成首轮：权限 20 组、诊断渲染 4 组、相关客户端/类型检查及 V19 线上只读验收通过；11 个原脚本中历史趋势脚本因旧内联组件位置断言失败。已完成 390 像素手机与宽屏检查、比赛筛选/7 行 CSV、Fiora 趋势 9/5/3 条切换、管理员维护返回；匿名在外层收到 HTML 401。普通会员 API 仍返回诊断字段已隔离复现；没有创建生产测试账号或发送邮件。首轮报告位于该会话 outputs，不等同于俱乐部公开验收。

## 2026-10-26 开放前第一步

- 新增服务端 `club-response` 白名单投影，普通账号不收到来源错误、检查时间、进度状态、哈希/解析器版本或嵌套文件诊断；官方参赛信息、时段、出场顺序和来源链接保留，使用 `needsReview` 标记不确定性。只有实际 active 管理员保留完整诊断；不接受请求参数或身份头伪造角色。
- 网页与会员入口采用响应类型，主内容使用安全状态标志。赛程匹配只依赖所需字段；历史成绩/选手/教练存档和私人安排没有迁移或覆盖。
- 历史趋势回归改为检查实际 `OfficialSourceReference` 放置位置与组件渲染，保留单类别、同年年龄归并、原始成绩和空状态检查。
- 本轮新增真实 API 角色契约：家长、选手、教练、普通会员及非 active 管理员身份均不返回诊断；管理员保留嵌套诊断；投影前后赛程相同且不修改存档对象。测试使用内存数据库和模拟邮件。
- 本轮通过：核心权限 21 组、诊断渲染 4 组、历史趋势、会员客户端 11 组、官网同步客户端 7 组、教练筛选 8 组、语言、官方样本、出场顺序、PDF 导入 11 组、粘贴、Web TypeScript 及 Git diff 检查。官方生产构建通过，仍有既有 CSS/路由分类提示；沙箱子进程 EPERM 后按工具审批在允许环境重跑成功。访问范围、邮件配置、注册暂停状态和既有小时任务不变。
- V20 私人部署 `appgdep_6adf7ee9b5ec81919dbfc1b18d51a33a` 于 2026-10-26 12:25 Toronto 返回 `succeeded`，运行提交 `301a777a88109a59099fd26aac0b266e3d7c757f`。官方源码助手已核对同一来源并同步、归档；使用续期凭据后成功。原站点 custom 仍为 1 位获准用户、0 位外部访客。
- 发布后浏览器库存查询和重新创建线上标签页均超时，V20 线上视觉/真实角色浏览器复核未完成；不能以部署成功、隔离契约或 V19 旧截图替代。本轮没有建立生产测试用户、发送真实邮件或扩大访问。
- 官网只读快照重新查询：2026-10-26 12:02 Toronto 左右，日历 39 场。November Sectionals 保留旧名单、88 个时段；Adult 67/67 报名 PDF、赛程 0；Keswick 当前目录状态 62/62 已核对，包含保留旧文件的存档统计为 62/64、2 份待核对，40 个时段。不同统计口径不可混称全量成功；本轮未手动触发同步或修改解析规则。未查询新的 Worker 错误日志，不沿用旧窗口证明当前无错。

## 2026-10-26 开放前第二步：邮件接通准备

- 用户要求开始第二步。已只读核对线上 V20 与运行配置 revision 1：仅存在认证密钥，`RESEND_API_KEY`、`HSC_EMAIL_FROM`、`HSC_EMAIL_VERIFICATION_ENABLED` 尚未配置；未输出密钥值。
- 沿用现有 Resend HTTPS 适配、一小时验证与重发流程，已核查提供商官方域名及最小权限说明。当前等待用户提供可管理 DNS 的发件域名，以及是否已有 Resend 账号；不假定拥有俱乐部域名，也不用托管 `chatgpt.site` 地址作为自有发件域名。
- 配置按域名验证 → 最小权限密钥安全写入（开关先关闭）→ 旧账号影响核对 → 获授权的单收件人真实验收推进。运行变量须部署保存版本后生效。启用后旧未验证非管理员账号会受到验证要求，管理员恢复路径需先保留并检查。
- 本轮尚未修改生产变量/DNS、注册服务、购买域名、建立生产测试账号或发送真实邮件。第二步未完成，不宣称真实送达；网站外层访问、小时任务及原数据库保持现状。具体操作准备记录在测试会话 outputs 的《第二步-邮件接通准备.md》。

## 2026-10-27 Resend 密钥配置

- 用户已通过 Google 注册并自行完成 Edge 中的登录。Resend 页面显示尚无发件域名、尚无发送记录；原有 Onboarding 密钥未删除或轮换。以上是本轮页面观察，不作为后续实时状态。
- 用户在创建前明确确认后，建立 `HSC-mail-test`，权限为 `Sending access`、范围为 `All domains`；当前没有已验证域名，尚不能限定到某个域名。密钥通过会话内传递写入原 Sites 项目的 `RESEND_API_KEY` secret，未写入源码、报告、命令参数或本地环境文件。
- Sites 运行配置从 revision 1 更新为 revision 2，保留原认证密钥，设置 `HSC_EMAIL_VERIFICATION_ENABLED=false`，未填写 `HSC_EMAIL_FROM`。复用已保存的 V20、运行源码 `301a777a88109a59099fd26aac0b266e3d7c757f`，配置部署 `appgdep_6ae155ebbd24819188231b7bc7dd11d9` 于 2026-10-27 21:55 Toronto 返回 `succeeded`、`env_set_revision=2`。网站访问范围仍为 custom，未修改数据库、账号或既有小时任务。
- 准备下一次单收件人测试：使用 Resend 提供的试发地址，仅发送到当前 Resend 账号自己的邮箱；邮件仅说明连接测试，不含验证链接或选手资料，不创建生产测试账号。尚未发送，不代表邮件送达或完整邮箱验证流程通过。
- 正式会员发件仍需用户提供可管理 DNS 的域名，完成提供商验证、确定发件地址，并核对旧未验证账号影响后才启用。Resend 试发域名不能用来开放会员注册。
- 本轮仅配置与文档变更，未重跑不相关代码测试；部署成功不替代真实邮件、浏览器角色或公开运行验收。仓库中既有测试 PDF 删除项与本轮无关，未修改这些文件。

## 2026-10-27 单封试发与计费核对

- 用户明确确认发送既定测试邮件后，通过 Resend API 发送一封连接测试给当前账号自己的邮箱。使用 `onboarding@resend.dev`，主题为“HSC 邮件发送测试”，正文仅“这是一封 HSC 邮件服务连接测试，无需回复。”；带固定本次幂等键，API HTTP 200 返回邮件 ID。未重复发送、未发送队员资料、未创建网站账号。
- Resend Emails 页面对应记录显示 `Delivered`。这证明提供商报告收件服务器接受，不证明进入主收件箱、已阅读或完成 HSC 签名验证链接。未查询用户 Gmail 内容。
- 应用户问题只读核对 Settings → Usage / Billing：Transactional、Marketing、Team 均为 Free；Transactional 本月 1/3,000、当天 1/100。Billing 显示 Transactional 与 Marketing 均 `$0 / mo`、没有付款方式、没有发票；Pay-as-you-go 在免费计划下不可用。没有点击升级、添加银行卡、开通超额付费或购买任何服务。
- 官方价格页同日显示 Free 为 $0/月、3,000 封/月、100 封/天；自动超额计费只适用于付费订阅。当前单封测试在免费额度内。此记录仅涉及 Resend，不推断 Sites、ChatGPT 或域名注册费用。
- 原网站仍为 V20 / 运行配置 revision 2，邮件验证开关保持 `false`。下一步仍需用户可管理 DNS 的发件域名，再确定真实发件地址与启用前账号影响。没有新增部署或更改网站访问范围。

## 2026-10-29 Keswick 类别串配修复

- 用户指出 Annie 在 Keswick 同时出现 U10 与 U10 Non-Qualifying。根因是 `categoryCompatible` 未检查资格类型，只在结果中将 NQ 跨配标为候选；同时 Artistic 报名会匹配未写 Free 的普通滑行类别，导致其他孩子也出现多余时段。
- 通用匹配规则区分普通与 Non-Qualifying/NQ（含常见空格、连字符与缩写），分开 Artistic 与普通滑行；官网明确用完整类别加斜线表示共用时段时保留两类报名。年龄合并 `U12/O12` 不会取消 NQ 限定。Starting Order 使用同一兼容检查，防止资格/年龄串用出场信息。历史趋势的分类归并规则不变。
- 对官网当前 61 份报名 PDF 全部只读解析成功，619 条报名中有 17 条候选关联；当前赛程可明确解析 40 条。离线旧规则生成 39 行，修复后 15 行，排除涉及 10 位孩子的 24 条错误匹配。这个对比只针对当前公开目录，不代表生产保留的被移除文件已清理，也不把未支持的 Artistic 赛程推测补齐。
- 官方名单中 Annie、Shirley 均为 STAR 5 Women U10 Group 2；修复后各只匹配 2026-11-21 13:15–14:40、GREEN RINK。真正报名 NQ 的 Violet、Makayla 保留自己的 NQ 时段；Max 的官网明确共用男单时段保留。不修改官方报名、教练安排、私人备注、数据库或账号。
- 本轮已通过：新增类别回归 7 组、原官方样本/Starting Order、PDF 导入 11 组、历史图表、权限/提醒 21 组、教练筛选 8 组、诊断渲染 4 组、语言、Web TypeScript 及官方生产构建。仍有既有 CSS 重名与路由分类提示。测试使用隔离数据，没有真实邮件；新版本发布状态待下条记录确认。
- 原工作区已有 7 个测试 PDF 删除项，本轮未覆盖或提交这些删除。使用原提交的隔离发布副本执行完整 PDF 回归与发布，保留原源仓库和站点身份。
- 2026-10-29 新查只读同步快照：日历 39 场；Keswick 当前目录 61/61 已核对，连同保留旧文件的存档口径为 61/64，3 份旧文件待核对；匹配报名 19、时段 40。与本轮离线当前目录 17 条候选关联口径不同，不混称全量生产验收。没有触发新的手动官网同步或查询本轮 Worker 错误日志。
- 邮件下一步：用户说明目前尚不能接管 HSC 域名，需要等待。正式邮件接入等待域名管理员协助；无需接管整个域名，可由管理员批准并配置发信子域名的验证记录。保留已验证的自用试发结果与关闭的注册开关，不购买域名、不开通付费、不用 Resend 测试域名开放会员注册。
- 用户随后提供邮件头截图，显示回复地址使用 `hamiltonskating.ca`，实际发信与签名使用 `hamiltonskating.uplifterinc.com`。前者是未来候选发件域名，尚未核实 DNS 权限或进行验证；后者位于第三方平台域名下，不能视为已获俱乐部 DNS 控制。用户明确表示以后接管再用，现在不可用；本轮不创建域名配置或发送该域名邮件。
- 用户明确要求只控制浏览器，不接管电脑。后续 UI 验收仅使用浏览器专用接口，不再用 Windows Computer Use 移动鼠标、切换窗口或操作桌面。本轮专用浏览器接口不可用；系统级浏览器操作被 Escape 停止后未再调用。后台源码、测试及 Sites 发布通过正常工具继续，线上视觉复核仍未完成。
- V21 配置部署 `appgdep_6ae3661b86148191a127d81785a3e2e6` 于 2026-10-29 11:28 Toronto 返回 `succeeded`、`env_set_revision=2`；运行提交 `da6c427c2ecf7be7a92efab3fd954b3eff848b09`。官方源码助手完成同一源码推送与归档，保存 V21 后发布；原私人 GitHub main 正常推送到相同提交。原工作区已按内容哈希核对后快进到同一提交，7 个既有 PDF 删除项继续保留且未提交。
- 部署前重新核对网站仍为 custom、1 位获准用户、0 位外部访客。新页面通过原浏览器面板打开请求返回 queued；没有可用的专用浏览器交互工具，因此 V21 的线上视觉复核未完成，不以旧截图或离线快照替代。

## 2026-10-29 指定人员内测准备

- 用户提供首批内测名单：原所有者本人、两位新家长及一位教练；后续明确要求自行创建用户名/密码，不进行 HSC 邮箱验证。真实邮箱仅存 Sites 安全运行配置与访问名单，不写入源码或本 Note。
- 家长的主页候选选择已由用户确认：Ariana Wu，以及 Ava Tsai / Ayan Tsai；这些是主页选择与待审核关系信息，不自动新增私人关系。用户明确确认 Jennifer Jackson 就是原教练文本中的 Jen Jackson；原 `Jen Jackson/Bryce Davidson` 文字保留。教练负责哪些选手尚未确认，不授予写权限。
- 新增 `HSC_PILOT_REGISTRATIONS` 内测例外，仅允许配置的邮箱和身份，且注册邮箱须与托管平台可信身份一致；普通新注册继续暂停。用户自行设置密码，Better Auth 继续负责哈希与会话，`email_verified` 保持 false，不调用 Resend、不建立伪验证或自动提权。注册后进入共享官方赛程账号；私人权限仍由既有批准流程管理。原所有者管理员不降级、不另建同邮箱家长账号。
- 客户端读取当前身份的内测能力，只显示自己的指定身份，注册成功后直接登录；未获内测资格的人仍看到原邮箱验证提示。托管层访问登录与 HSC 邮箱验证是两回事，不承诺取消托管平台自身的身份检查。
- 已通过权限/认证/提醒核心 23 组（含两组新的实际内测注册回归）、会员客户端 11 组、Keswick 类别 7 组、语言、Web TypeScript 及官方生产构建。既有 CSS 重名及路由分类提示仍存在。内测名单已存为 Sites secret，配置 revision 3；正式邮件开关仍为 false。配置部署和外部访客名单更新等待本轮后续结果。没有代用户注册生产账号或发送 HSC 验证邮件。
- 字体反馈已记录。源码色值检查：部分次要文字对白底约 3.14:1、表头约 3.46:1、部分元信息约 2.69:1；主文字约 12.97:1。按用户“如果大家都反馈再改”的要求，本轮暂不改配色，先收集内测反馈。
- 继续遵守只用浏览器专用控制的要求；目前没有可用专用接口，未再使用系统级电脑控制。浏览器真实用户注册验收仍须由受邀本人完成，不用隔离 API 测试冒充真实用户通过。
- V22 部署 `appgdep_6ae36df00f488191aa766802681dfe0b` 于 2026-10-29 12:02 Toronto 返回 `succeeded`、`env_set_revision=3`。运行提交 `9bf7d4121c1cc4a0917a2966d84a0b430a4d8f5d`，源码与归档由官方助手核对并同步，原私人 GitHub main 也正常推送到同一提交；原源码工作区快进同步，7 个既有 PDF 删除项仍保留。
- 部署成功后按用户指定名单更新 Sites 访问，返回 access revision 2：custom、原 owner 保留、新增 3 位 external viewer，无 editor 授权。平台允许外部邀请；只加入这批邮箱，没有将站点设为 public。平台工具未提供邀请邮件实际收件证明，不宣称测试者已经收到邮件或完成访问。
- 使用说明位于内测会话 outputs 的《首批内测-使用说明.md》。这批用户自行注册，家长填写名单中孩子姓名；两个孩子可在主页另加一人。教练填写名单内选手用于主页选择，不把 Jen/Jennifer 姓名关联自动变成私人选手关系。真实个人注册、再次登录和设备反馈仍待本人验收。

## 2026-10-29 增加一位家长内测

- 用户明确要求新增一位家长，孩子为 Sydney Mitchell；已在原候选名单唯一核对到 `HSC-837A240774`。真实邮箱仅加入原 Sites 访问名单和加密内测配置，使用说明记录给用户转发；本 Note 不保存邮箱。
- 以新读取的配置 revision 3 核对此前内测列表后，保留原 3 位并新增 parent 条目，运行配置更新为 revision 4。复用已保存 V22 部署 `appgdep_6ae37915b2e081918bb30abc04c6a8aa`，于 2026-10-29 12:49 Toronto 返回 `succeeded`、`env_set_revision=4`。
- 部署后新增 external viewer，平台返回 access revision 3、custom、4 位外部访客，原 owner 与其余名单均保留，无额外 editor。新用户可按当前受邀流程自行注册、不走 HSC 邮箱验证；没有代她创建账号、设置密码或授予私人家长关系。
- 此次仅增加指定测试者。上一轮讨论的“公开首页、专属邀请链接注册、免托管登录”尚未实施，也未将站点改为 public；不能把增加内测邮箱说成公测入口已切换。新增者首次实际注册与 Sites 邀请邮件收件情况尚未验收。
- 无运行代码更改，未重复构建或代码回归；本轮以运行配置部署成功与访问名单返回状态验证。原数据库、正式邮件开关、已有小时任务和电脑控制约束不变。

## 2026-10-29 切换公开登录入口

- 用户明确要求“切换入口”，授权同一网址公开显示登录/注册页，让 4 位指定测试者无需先登录 ChatGPT/Sites，通过各自专属链接注册，仍不发 HSC 邮箱验证码/验证链接。本轮不公开会员数据，不新增其他测试者。
- 注册授权改为 32 字节随机令牌，绑定固定邮箱、申请角色、7 天有效期；运行配置只存 SHA-256 哈希。链接放在 fragment，浏览器读取后从地址栏移除，通过同源 POST 核对，不把明文令牌放在 query、源码、日志或 Git。私人交付文件供用户逐人转发，不由助手发送外部邮件。
- 成功注册后在原 app_meta 中记录哈希已使用；重复邀请不能重设旧账号密码，校验失败不消耗链接。不做数据库迁移、不伪造邮箱已验证，不因家长/教练申请身份授予私人关系或写权限。匿名配置不返回名单；错误、过期和邮箱/角色篡改被拒绝。
- 客户端直接呈现注册表并预填锁定邮箱，保留自行设置用户名/密码和名单姓名；普通网址提供登录及邀请制说明。已有账号继续用邮箱/用户名和密码登录，原管理员及恢复路径保留。
- 已通过核心权限/认证/提醒 25 组（含公开入口邀请及匿名保护）、会员客户端 11 组、Keswick 类别 7 组、语言、TypeScript 及官方生产构建。邀请哈希配置 revision 5 已随 V23 生效；后续线上验收如下。不代测试者创建生产账号，不消耗真实邀请做注册测试。
- 字体配色继续按此前决定收集反馈，本轮不变。继续遵守仅浏览器专用控制的约束，没有调用系统级电脑控制；未以 API 验证冒充完整浏览器交互验收。

- V23 部署 `appgdep_6ae38013b950819192e0b1a99474426f` 于 2026-10-29 13:19 Toronto 返回 succeeded、env_set_revision=5；随后将原站点切换 public，access revision 4。设置初期匿名仍遇平台 401，短暂生效等待后首页 GET 200，无 ChatGPT 登录页。匿名 config 不泄露名单，伪造身份头返回 identity:null，club/mobile/coaches/member-admin 与 plans/sync/MCP 请求返回 401；无效邀请 403，四份真实邀请只读核对 200、绑定邮箱和角色一致、无需邮箱验证。未创建生产账号或消耗邀请，实际浏览器首次注册仍待受邀本人完成。
- 私人交付文件在会话 outputs 的《公测注册链接-分发清单.md》及四份个人文件；有效期至 2026-11-05 12:07 Toronto。用户逐人转发，不群发整份清单，不将令牌写入 Git。已有小时任务和数据库保留，未手动触发同步。
- Sites 原源码和本地原工作区已同步 V23，七个原有 PDF 删除项保留。同步原私人 GitHub 的操作被自动审批拒绝，理由为本次未明确授权向外部仓库导出源码；未绕过或重试，该远端仍停留在此前提交。用户随后明确回复“commit”，已授权补做并正常推送原私人 GitHub main：00218a4 → c9bc6d6（含公开入口源码及上线记录）。未包含七个未提交 PDF 删除项；本次仅补充同步记录，不改运行代码或重部署。

## 2026-10-29 原管理员手机密码登录诊断

- 用户报告用原所有者邮箱在手机密码入口无法登录。只读核对线上 D1：原所有者会员为 active/admin，但 hsc_auth_user 尚无该邮箱，hsc_auth_links 为空；因此未建立或关联 HSC 密码账号。没有读取密码/会话表、创建账号、重置密码或更改权限。
- 近期日志两次 POST /api/auth/sign-in/email 返回 401，Worker outcome 为 ok，符合账号尚未建立的状态；不能据此归咎密码输入错误。此前“可直接用 HSC 密码登录”的说明缺少该邮箱已设置密码的确认。
- 原管理员可从受支持的 /signin-with-chatgpt?return_to=%2F 入口证明原身份，回到主页后展开“设置邮箱 / 用户名登录”，创建并勾选关联到当前管理员账号，使用同一邮箱由本人设置密码。关联完成与手机再次登录仍待用户操作，不能记录为已成功。
- 本轮无运行代码、配置或访问范围修改；不需重部署。继续只使用浏览器专用入口，未调用整机控制。

## 2026-10-29 修复管理员关联注册的 Worker 请求兼容性

- 用户实际提交“关联当前管理员账号”后返回 503。只读确认当次未生成该邮箱的密码账号或关联记录。线上请求标识 56bddd5ce53dda16c236f20e2c1e7408，POST /api/auth/sign-up/email；不保存请求正文或密码。
- 使用已构建的实际 Vinext 路由、Cloudflare workerd、临时 D1 与虚构身份复现相同 503，定位原生 Request 构造器收到框架包装对象时报 TypeError: Invalid URL: [object Request]。之前 Node 内存数据库回归未覆盖该运行时差异；受邀注册同样经过此处。
- 转交 Better Auth 时改用明确 URL、方法、复制的请求头及新的 JSON 正文，删除已失效的 content-length。身份、会话、Origin、邀请绑定和管理员关联校验不放宽；由本人设置密码，不代注册、不改生产数据库或配置。
- 新增 scripts/check-owner-registration-worker.mjs，在生产构建后用临时 Worker 完整验证管理员注册、同身份关联、邮箱/用户名登录、原会员 ID/管理员角色保留，以及匿名拒绝、受邀家长注册与重复邀请拒绝。实际 Worker 回归已通过；核心权限/认证/提醒 25 组、Web TypeScript 和官方生产构建通过，未发送邮件。V24 部署 appgdep_6ae38999933481918c76ab424f32d8d3 于 2026-10-29 14:00 Toronto 返回 succeeded，env_set_revision=5；网站 public 及四份邀请配置不变。上线后匿名首页与 auth/config 200、club 401，正常入口和数据限制保留。源码已正常快进推送原私人 GitHub main，原本地工作区同提交，七个既有 PDF 删除项保留未提交。用户须刷新后本人重新提交关联表，生产账号实际关联和手机登录仍待本人验收；不以隔离 Worker 回归冒充该账号已成功注册。

## 2026-10-29 同步手机布局到网页安装入口

- 用户补充此前由手机网页自动提示安装。此前仅生成 APK 不能证明其原来的浏览器安装入口已更新；本轮明确区分浏览器管理的网页应用与 Android APK，继续在原网址支持手机浏览器及主屏幕入口。
- 从手机分支 840d070 仅带入 app/club-app.tsx、app/club-mobile.css、app/layout.tsx 三份共享响应式界面文件，不把原生工程版本/构建路径并入网页主线。沿用手机已验证的卡片、短导航、折叠筛选和文字对比度；桌面保留表格。
- 安装说明见 docs/mobile-web-install.md。原 manifest/start_url 保留，无离线 Service Worker，不强制浏览器弹安装提示，不公开上传 APK。原 public 外层、邀请规则、认证和私人权限不变。
- Web TypeScript、教练筛选/CSV 8 组、语言检查与官方生产构建通过；在新构建上再次执行隔离 workerd，管理员关联、邮箱/用户名登录、匿名阻断及受邀注册/单次使用通过。V25 部署 appgdep_6ae39724148881918fea4a66f98d8a0b 于 2026-10-29 14:57 Toronto 返回 succeeded、env_set_revision=5；原 public 范围不变。原私人 GitHub main 与本地主线已正常快进同步，七个既有 PDF 删除项保留。匿名线上检查：首页 200、3 份样式资源均 200，手机卡片/短导航/折叠筛选规则存在；manifest 和图标 200，display=standalone、start_url=/，club 数据 API 401。检查记录在会话 outputs/mobile-web-http.json，不代表用户已完成安装或视觉验收。继续不使用整机控制；真实手机视觉和安装菜单仍须用户本人验收。

## 2026-10-29 教练按日期综合日表

- 用户明确需要教练能直接看出每天多少位选手、哪些项目、什么时间；此前逐项大卡片不便扫读。Coach 页改为按比赛当地日期分组的综合日表，每天显示按 skaterId 去重的人数、项目数及时间待确认数；不同孩子同名仍分开计数，同一孩子多个项目只计一位。
- 已确认的官方组别开始时间在各比赛时区内升序排列，待确认候选项目放后面，明确显示 TBC/候选且人数说明含候选安排；不把候选时段或组别时间推算为个人时间。不同比赛时区分开显示，不把异地当地钟点混作同一时间线。官方明确公布的个人时间可另显示。
- 手机与桌面均使用紧凑四列表：组别时间、选手/项目（附教练）、冰场和逐行展开。展开复用原始详细赛程呈现，保留官方来源、Starting Order、教练集合/备注及原写权限。个人/选手页继续原卡片，本轮没有改数据库或成员权限。
- 原比赛/教练/日期/已分配筛选保留，日表和 CSV 共用同一筛选后排序。新增日表逻辑/静态渲染回归 6 组（含官方练习可辨识），加原筛选/CSV 8 组及诊断隔离 4 组通过，语言、Web TypeScript 及官方生产构建通过。V26 部署 appgdep_6ae3b39533b88191a3f59cdb4bae1aa2 于 2026-10-29 16:59 Toronto 返回 succeeded、env_set_revision=5，原 public 范围及安全运行配置不变。匿名线上检查 Coach 路由与样式均 200，日表/日期标题/人数统计/手机紧凑时间列规则已送达，club 数据 API 401；记录在会话 outputs/coach-daily-http.json。运行源码正常推送原私人 GitHub main，原本地 main 已快进同步，七个既有 PDF 删除项保留未提交。APK 1.1 本轮未重建，不把网页/主屏幕入口更新说成原生包已更新。仍无浏览器专用或真机控制接口，未使用整机控制；静态渲染不冒称实际手机视觉验收。

## 2026-11-03 历史比赛完整排名与手机筛选

- 用户要求从选手历史比赛进入同组全体对手排名，再查看任意选手技术／节目内容明细。原底稿仅收录关联选手，新增经会员认证的只读 /api/results，按服务器存档 record ID 获取官方来源；不接受客户端任意 URL，不改会员关系、名单或数据库 schema。
- 支持官方 Skate Ontario / Skate Canada 类别和逐项 PDF、Skate Canada 公开成绩与逐动作／PCS 接口，以及可读的 ISU HTML 排名。类别、年龄、Group、NQ 与项目严格区分；Short/Free 分标签。单项目类别仅在姓名和总分完全吻合时附加明细。多项目 API 合计明确标注各项目相加，类别名次取官方 final segment，缺项不计算总分。
- 技术分 TES 与节目内容 PCS 比较名次按完整同项目官方分数计算，使用 1/1/3 并列规则；退赛不计零分，任一已评分对手缺少分项时不计算该项名次。PCS 内保留 Presentation/Performance 等原始分项，不把 PCS 冒称单独官方 Performance 名次。点击任意选手显示基础分／系数、GOE、裁判评分与得分，官方页码来源保留。
- 官方读取限 HTTPS 白名单、跳转复核、大小／页数／超时上限；内存缓存上限 20 项、15 分钟，失败显示明确状态与官方来源。部分 ISU 来源仍返回 403，不承诺所有历史赛事实时完整可读。
- 手机原生大菜单替换成页面内有高度上限的可搜索列表；历史筛选默认收起、筛选面板限制高度；采用清晰系统字体。成绩表手机把技术／PCS 名次放在对应分数下方，减少横向滚动。桌面保留原生选择框。未操作整机界面；尚无浏览器专用／真机视觉验收。
- 真实 Provincial U10 类别与细分各 18 人、动作和 PCS、退赛与并列、跨组/NQ 来源隔离、API 明细、HTML 和手机控件初始渲染 10 组通过；历史趋势、教练筛选 8 组、教练日表 6 组、诊断隔离 4 组及语言检查通过。官方生产构建及实际 workerd 验收已通过：临时 D1 中验证全组 18 人真实 PDF、API 逐项评分、匿名拒绝／任意来源拦截、原管理员注册关联和邀请单次使用，以及新自定义域名登录／同源保护；核心权限 25 组通过，未发送真实邮件。核心权限回归中的共享赛程样本日期原为 2026-11-01，随实际日期推进已过期；仅将共享赛程和提醒集成样本改为运行次日，保留原私密性及固定 DST 边界断言，避免误判功能回归。
- 原工作区存在七个未提交 PDF 删除项，保留原状；发布改用独立干净 checkout，不把既有删除纳入提交。
- 用户已自行购买 memberportal.dev，明确要求 hamiltonskatingclub.memberportal.dev。已通过 Sites 添加该唯一子域名，域名 ID appgdom_6aea04ea577c819193b05c859edd413e；当前 pending，DNS／证书待验证。已提供 CNAME 与两条 TXT 的准确记录，当前无 Cloudflare DNS 或浏览器专用操作接口，未操作整机、未更改 DNS／续费或购买设置。登录来源只新增该确切 HTTPS origin，保留旧网址、本机与严格同源保护；实际 Worker 验证包括新域名密码登录、原管理员身份保留与跨站拒绝。2026-11-03 11:08 Toronto 刷新状态为 pending／pending_validation；公开 DNS 查询三条记录尚不存在，不能宣称已启用新网址。已提供三条记录的 Cloudflare BIND 导入文件及取消代理的官方步骤。未发现 Cloudflare 专用连接器，未安装其他云端浏览器或要求用户交出密码。

- V27（运行源码 4d4276a3ff6317009e51138f6a1a8708fc68427a，保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_f23291bfbe3c8191b07dbd8b60cfe5be）部署 appgdep_6aea0919ca548191be0ec679332853ad，于 2026-11-03 11:17 Toronto 返回 succeeded、env_set_revision=5。原 public 范围及邀请／邮件运行配置保留。匿名线上检查 workspace 与样式 200，手机选择器／有界列表／系统字体／排名表样式已送达，club 与 results API 均 401；记录在会话 outputs/results-mobile-http.json。TypeScript、语言、核心 25 组、成绩 10 组、历史趋势、教练日表／筛选和实际 Worker 回归均通过；未做真实手机视觉或用户账号登录验收。
- 运行源码已正常推送原私人 GitHub main，原主工作区快进到同源码，七个既有 PDF 删除项保留未提交。原 keswick-release 工作副本保留本轮编辑及其既有删除，干净发布 checkout 为 work/results-release；不将旧工作副本的未提交删除带入发布。原生 APK 未重建。域名 CNAME 截至 11:17 Toronto 公开查询仍 NXDOMAIN，需用户导入已提供的三条 DNS 后继续刷新 SSL 状态。

## 2026-11-03 自定义域名接通

- 用户确认已导入 Cloudflare DNS。只读核对 hamiltonskatingclub.memberportal.dev 的 CNAME、OpenAI 所有权 TXT 与 Cloudflare 所有权 TXT 均与原生工具要求一致。首次刷新为 pending／active_redeploying、证书 active；2026-11-03 11:24 Toronto 再刷新，域名、provider 与 SSL 均 active，last_error 为空。未重复新增域名，也未修改 DNS、代理、续费或购买设置。
- 11:25 Toronto 通过正常 TLS 校验访问 https://hamiltonskatingclub.memberportal.dev：首页与工作区 200、auth/config 200；匿名 club/results API 401；manifest 200，HSC Club Portal、standalone 与 start_url=/ 正常。记录在会话 outputs/custom-domain-http.json。此前短暂 404 为路由更新阶段，最终检查已恢复 200。
- 复用原 V27、原数据库和原 public／会员权限；无代码／环境变量更改，无新账号、重置密码或真实邮件。新域名的真实用户密码登录及手机安装仍由用户本人验收；本轮 HTTP 检查不能冒充实际账号已登录。原网址继续保留，新域名浏览器会话需独立登录。仅文档记账，不为此重复部署网站。

## 2026-11-03 Carson Starting Order 与手机顶部

- 用户报告 11 月 5 日 Carson 仍为 TBC。核对官网：Start Orders & Results 为 skatingresults.ca 动态页面，旧 HTML/PDF 解析器无法读取；赛事页新增 Awards Schedule 排在实际比赛赛程前，旧逻辑误将颁奖 PDF 当比赛赛程，保留了上次有效资料。
- 新增经过 HTTPS 同源／UUID 验证的动态出场接口读取；只选已有官方报名名单关联选手的类别，最多 12 类／24 项／每项 500 行，读取失败保留相应项目旧数据并标待核对，未公布的序号不自行补齐。保存可直接打开的官方 Starting Order 链接；同步结果新增最多 40 行共享官方赛程预览供核对，不含私人备注或教练文本。赛程选择排除 Awards，解析版本升为 schedule-bands-3，清理此前误导入 Awards 所留下的诊断。
- 真实样本已确认 Carson Short #19、Warm-up Group 4，对应 2026-11-05 MOLSON RINK 11:15–12:15 的官方 (16–25) 时段；个人具体分钟未发布。Free 的 sortOrder / warmUpGroup 当前为空，保持待确认，不将 Short 的顺序用于 Free，也不由节目长度或人数推算个人时间。新回归 6 组、原 Starting Order、官网导入 11 组、同步客户端 7 组、诊断隔离 4 组和类型／语言已通过；实际 Worker 的官网同步／临时 D1 回归已通过，确认不抓取 Awards PDF，保存 Carson 的 #19／热身组4，并解析为 11:15–12:15；官方只读现场预检成功读取报名 290 人、关联 10 人、16 个项目和 144 条已公布顺序，错误为 0。生产同步结果在发布后补记。
- 通过真实 Chromium 与 WebKit 手机参数模拟检查 320/375/390/430px、1280px 对照、中英文家长页面 40 例，加管理员窄屏 16 例，均无顶部交互控件重叠或越界。针对真实截图显示的品牌四行挤压、返回入口压缩、Reload saved data 竖排，改为两行顶部和独立标题操作行；手机保留短返回入口，桌面完整标签保留。教练综合日表直接显示出场序号／热身组及官方链接，无需展开详情。使用隔离 API 测试数据，不读取用户个人浏览器配置、不接管桌面、不冒称真实用户登录或 iPhone 真机。测试脚本和报告说明见 docs/mobile-web-install.md；截图在会话 outputs/mobile-header-*。
- 已验证 Windows 项目内独立安装 playwright-core 1.64.1 与 WebKit 27.2，Chrome 使用已有程序。依赖、浏览器缓存、截图均未进入 Git；只保留可复现脚本。当前手机端为浏览器主屏幕网页应用，iPhone 可用 Safari 分享→添加到主屏幕；App Store 原生版未发布，未构建 iOS 安装包。

- V28（运行源码 88c30c4103a75c4f0b6d7094175f1e818d61cfaa；保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_dbd9fb138ebc81919282fc7c52f901f8）部署 appgdep_6aea196ed86c81918fbd85a8209e8ece 于 2026-11-03 12:27 Toronto 返回 succeeded、env_set_revision=5、MCP ready。原 public、密码／邀请／邮件配置和自定义域名保留。最终构建与实际 Worker 验证通过；核心权限 25 组、Starting Order API 6 组、教练日表 7 组、导入 11 组、同步客户端 7 组、诊断隔离、类型与语言通过。
- 发布后通过原 HSC 工具同步 SO-325444：290 位参赛者、10 位关联选手、86 个已识别时段；生产返回 Carson Short #19、Warm-up 4、2026-11-05 MOLSON RINK 11:15–12:15、uncertain=false、individualTime=null，官方跳转链接指向对应项目的 Starting Order。仅第 3/4 页缺少完整时间的其他类别保留待核对提示，不能把这次同步冒称全场无错误。同步核验在会话 outputs/carson-live-sync.json。Free 当前未公布序号，继续待确认。
- 正式自定义域名首页／工作区 200，匿名 club/results API 401；WebKit iPhone 尺寸、中英管理员页面再验 4 例，顶部、导航及无需展开即可见的 #19／热身组链接通过。加本地 56 例共 60 个浏览器视图，API 均为隔离测试数据，不代表生产账号登录／iPhone 真机验收。截图与报告位于会话 outputs/mobile-header-production-webkit。开发预览已停止；源码正常推送原私人 GitHub、原主工作区已快进，七个既有 PDF 删除项保留未提交。

## 2026-11-03 更新私人注册测试邀请

- 用户要求解释 Sites 托管与个人 Cloudflare 托管的区别，并提供新测试链接；未授权迁移。当前仍复用 Sites 管理的 Worker/D1，个人 Cloudflare 只管理已购域名与 DNS。站点 public 范围、原数据库、登录与私人授权规则不变。
- 只读核对 hsc_auth_user，四位既有测试者均尚未注册。为原四个邮箱生成新的独立邀请，绑定原 parent/coach 申请角色，有效期至 2026-11-10T17:51:39.644Z（Toronto 12:51）。仅更新秘密运行配置 HSC_PILOT_REGISTRATIONS 为 revision 6，旧邀请已替换；不创建账号、不重置密码、不授予私人关系，不修改邮件开关。
- 复用 V28 保存版本，部署 appgdep_6aea1f429ea48191923d9f4f8dbe199d 于 2026-11-03T17:52:11.079074Z 返回 succeeded、env_set_revision=6、MCP ready。正式自定义域名的四次邀请验证均为 200、邮箱匹配、emailVerificationRequired=false；验证不消费邀请。未发送真实邮件。私人交付文件位于会话 outputs/新注册链接-*，原始令牌不入 Git 或本 Note。
- 待办：测试者自行设置 HSC 密码并注册；管理员审核私人关系。面向任意用户的普通注册仍需先完成真实邮件发送域名配置。此次仅配置发布和文档记账，无代码改动、无手机安装包重建。

## 2026-11-03 管理员选手与教练维护

- 用户要求说明更新写入方式，并能在网页新增、更新选手及编辑负责教练。新增管理员专用 /api/skaters 与选手档案内表单；名单页可新增，档案页可修改姓名、教练、训练与全名待确认状态，保存后当前工作区立即采用返回的持久资料。批量教练页改读当前 profiles，覆盖原名单及新增选手，原粘贴／自动保存／CSV 功能保留。
- 复用现有 hsc_admissions 与 coach_assignments，无数据库迁移；原选手 ID、成绩来源、代表俱乐部覆盖信息和 admitted 状态保留，新增 admitted=0。教练文本、姓名与训练状态不授予账号、角色或私人关系。服务端限制有效管理员、同源 JSON、字段与重复姓名，并通过原子审计门及资料／教练版本校验拒绝并发覆盖，记录 hsc_audit。旧批量页与单人编辑共用教练 revision。
- 类型、核心权限 25 组、语言和批量粘贴回归通过；真实 Worker／临时 D1 已验证新增／编辑、批量页包含新选手、重复与并发冲突、保留既有 admitted／人工俱乐部资料／其他 payload、审计，以及匿名／家长／教练／跨站写入拒绝。未在生产添加虚构选手或变更真实教练。
- Chromium 与 WebKit、320/390/1280px、中英文共 12 个隔离数据浏览器视图验证新增、编辑、失败后保留输入。真实手机样式检查发现并修复旧规则隐藏编辑按钮及保存提示遮挡重开表单的问题，同时加深表单字体。浏览器脚本、说明见 scripts/check-skater-editor-browser.mjs、docs/roster-management.md；截图位于会话 outputs/skater-editor-*。这些检查不代表真实用户账号或 iPhone 真机验收。
- V29（运行源码 43f68d60a722068bf880a143e30f451c7bd10d22，保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_2d72e4a6bd40819195e533a5b0061cab）部署 appgdep_6aea42b71dbc81918900275047c72c0e 于 2026-11-03T20:23:29.084601Z（Toronto 15:23）返回 succeeded、env_set_revision=6、MCP ready。最终构建及真实 Worker 回归通过；正式自定义域名选手档案页 200，匿名新 skaters／既有 club API 均 401；编辑表单、手机姓名布局和弹窗层级样式已送达，记录在会话 outputs/admin-roster-live-http.json。
- 测试过程中原源码凭证到期，首次打包自动审批拒绝旧打开提交编号；已先提交核验后的当前源码，重新取得有效凭证及对应打开结果，再按官方助手正常构建／保存／发布成功，没有绕过拒绝或使用旧源码发布。本轮不变更域名、public 范围、邮件、邀请配置或每小时任务。运行源码已正常推送原私人 GitHub，原主工作区七个既有 PDF 删除项继续保留，不纳入本轮提交；本机开发预览已停止。

## 2026-11-03 家长与测试账号的教练总表入口

- 用户反馈 Allison 添加 Sydney Mitchell 后看不到 Coach 页面，要求普通用户能查看其他孩子赛程。只读核对 Allison 为已注册 role=null、status=club-viewer；共享 /api/club 已允许读取官方全队资料，实际阻碍是 ClubApp 导航仅显示 admin/coach 的前端条件。
- 移除 Coach 导航的角色筛选，并在有效会员／赛程账号首页添加直达 /workspace?view=coach 的链接。私人教练安排、备注、编辑、管理员入口仍由原服务端角色和批准关系控制，无会员角色、关系或数据库修改。
- 类型、语言及会员入口 11 组通过；WebKit 的 role=null / club-viewer、Sydney 置顶而查看 Carson 官方总表，390/1280px 中英文首页与总表 8 个视图通过；Chromium 有效家长 390px 中英 4 个视图通过，共 12 例，导航与手机布局均无越界。报告在会话 outputs/shared-coach-viewer 与 outputs/shared-coach-parent；均为隔离测试数据，未代登真实家长账号。
- 真实 Worker/D1 回归通过：测试账号置顶一位选手后读取另一位选手的官方赛程，私人 coach_plans 不返回，写入、名单编辑与手动官网同步仍拒绝。初次隔离用例遗漏取消注册时默认置顶的 Carson，已明确替换主页偏好后通过，应用构建输入未改变。类型、语言、会员入口 11 组及最终构建通过。
- V30（源码 666e20a1f1dda3bf5c0f4c53ec23e645176a1c63；保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_3d84d8c8f75c8191b52d4ed10f37f416）部署 appgdep_6aea6618e74c8191b9adb6552e423c02 于 2026-11-03T22:54:26.411545Z（Toronto 17:54）返回 succeeded、env_set_revision=6、MCP ready。正式自定义域名 coach 页面 200、匿名 club API 401，记录在会话 outputs/shared-coach-live-http.json。public 范围、域名、数据库权限、邮件、邀请与自动任务均未更改；原私人 GitHub 正常提交推送，本机开发预览已停止，七个既有 PDF 删除项继续保留。

## 2026-11-03 STAR 1–4、档案筛选和成绩表可读性

- 用户要求覆盖 STAR 5 以下赛程，随后说明尚未确定具体漏记；本轮做支持范围核查，不将往届样本当成用户实际参赛记录。发现 STAR 1–3 无 Boys/Girls 的组别、命名 PAD 和旋转 PDF 坐标原先无法识别。新增官方 PDF 旋转坐标转换；保留页数与来源限制，支持 STAR 1–3 混合组、STAR 4 年龄组、独立 Elements/Team Elements 和明确 STAR 2/3 Solo 合并时段。仅对官网明确 shared warm-up 的紧邻续行采用同一组时间，仍不推算个人分钟。新真实样本验证 78 个时段、两份各 7 人报名表；Showcase 等未支持类别继续待核对。
- 官网日历已有 STAR 1–4，但固定最近三场会长期不读取较远赛事；保留每轮三场上限，将第三个名额改为未来45天内按上次检查时间轮换，最近两场保持优先。原每小时任务不重复创建，返回 nextEvents 含轮换目标。Niagara 2026 官方页面 https://skateontario.org/event/star-1-4-niagara-2/ 当前仅公告与邀请说明，尚未公开报名／赛程，不能生成具体孩子参赛或个人时间。
- 用户指出成绩趋势选 PreJu 后赛事列表仍有 STAR5/7。原趋势序列选择只改变曲线；现在选择序列同时更新类别／成绩口径筛选，曲线、计数和下方记录使用同一筛选，保留可切换到其他序列的完整选项。原 Fiora 17 条成绩不删除，PreJu 切换后列表为 3 条，STAR5 为 9 条。
- 排名表取消手机固定窄列及隐藏技术／节目内容名次，姓名不强制折行，表格自身横向滚动。评分细分拆成 J1…Jn 各裁判列，保留基础分、GOE、各裁判分与总分，动作／分项名不折叠，支持触摸与键盘聚焦的横向滚动区域。
- 类型、语言、官网导入 11 组、同步客户端 7 组、原 Starting Order、历史趋势筛选及新 STAR1–4 真实 PDF 回归通过。Chrome/WebKit、390/1280px、中英文共 8 个浏览器视图验证筛选后的表格只剩 PreJu、姓名不折行及 J1–J7 横向滚动；另验证带 J1/J3/Ref 的实际裁判编号与缺失 J2 保持对应空格，不按数组位置错误重编号。使用隔离 API，不代表用户真实账号登录。报告／截图位于会话 outputs/results-usability-*；PDF 渲染核对在 outputs/star1-4-pdf。最终真实 Worker 回归通过：STAR1–4 旋转赛程 78 时段／7 位参赛者、共享热身／PAD、原账号与私人授权、家长共享总表、Carson 官方顺序均通过。样本使用原名单已有 Fiona Villella，移除隔离用例重复创建的同名候选；没有修改生产名单。
- Sites 收费只读核对官方 https://learn.chatgpt.com/docs/sites#pricing：截至 2026-12-31 托管免费，2027-01-01 拟启用按流量和存储计量、套餐额度以上的超额费用；有数据库站点基础约25credits/月，自定义域约25credits/月，流量每10万请求约16credits，数据库每GiB/月约150credits。建站／修改计入 Codex，域名注册另付；无账户实际账单或套餐托管额度读取入口，不据此推断用户美元账单，没有修改任何计费设置。
- 2026-11-03 最后发布步骤因 Codex 用量上限导致自动审批无法完成，未执行该次操作；11-04 正常审批恢复后完成最终构建／验证。V31 源码 6477101f59dac15d96346aa4d3b619449416309b（应用代码 6718a20 与其相比仅隔离测试修正），保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_e9b59aa5da948191aa60f1e9554b1d7a，部署 appgdep_6aeb75dc2ab081919b16df063f9f7be2 于 2026-11-04T18:13:58.390558Z（Toronto 13:13）返回 succeeded、env_set_revision=6、MCP ready。正式自定义域名选手／教练页 200，匿名 club/results API 401，850px 横向排名表样式已送达；记录在会话 outputs/low-star-history-live-http.json。原 public、数据库、密码／邀请／邮件配置不变，无新定时任务。源码正常推送原私人 GitHub；七个既有 PDF 删除项保留未提交，本机开发预览已停止。

## 2026-11-04 公开上线准备交接

- 用户要求准备新会话继续公开上线，并完成后提交。已整理 docs/public-launch-handoff.md，包含 V31 基线、权限边界、发信域名待办、现有未验证测试账号的兼容要求、干净发布副本和原有删除项保护。
- 本轮只读重新核对最新保存版本 V31、public、env revision 6；RESEND_API_KEY 已配置，HSC_EMAIL_FROM 缺失，邮箱验证开关 false。没有修改注册、邮件、域名、权限或部署，没有发送真实邮件。本轮仅文档提交，不单独重部署。

## 2026-11-04 邮件启用准备与账号兼容

- 重新读取原 Sites 项目：V31、public、自定义域名和 SSL active；运行配置 revision 6，RESEND_API_KEY 存在、HSC_EMAIL_FROM 缺失、HSC_EMAIL_VERIFICATION_ENABLED=false。Resend 浏览器停在登录页，尚未读取账号域名/DNS，不将建议域名冒称验证完成。
- 补齐网页密码找回、一次性一小时链接、短密码/过期/重放/跨站拒绝、重设撤销旧认证会话及旧密码失效。验证/重设回调限定确切同源固定路径。邮件启用后，已消费专属邀请的既有测试账号仍可登录共享赛程；保留 email_verified=false，私人权限按原验证和批准关系控制。
- 新增 HSC_PUBLIC_REGISTRATION_ENABLED，只有邮件完整且此键明确 true 才开放普通注册；默认缺失/false 允许先做受控测信。原管理员恢复路径、Worker/D1、数据与每小时任务保留，无迁移、DNS/运行变量变更或真实邮件发送。
- Web 类型、语言、会员入口 11 组和官方生产构建通过。核心套件有既有解析器期望版本 3/实际 4 的断言失败；忽略目录 work/check-mail-regression.mjs 只在内存纠正该断言后 26 组通过，含密码找回和测试账号过渡，非真实邮件送达。Chrome 本地预览调用超时，本轮新界面未完成浏览器显示验收；发布结果待完成后补记。
- 可审核的发信子域、发件地址、DNS要求、双开关启用与回退步骤及备份/资源用量读取限制已写入 docs/email-verification.md。下一步需用户在已打开 Resend 浏览器登录，核对真实域名记录，再按明确授权发送一封受控邮件和正式开放注册。
- V32（运行源码 0570d3e395ae26c707365de5e583e529a2ef4646；保存版本 appgprj_6ad76ca2dba481919ba883865cbd5a0d~appgver_4183cc2af7d8819182bfa0d431eb03f2）部署 appgdep_6aeba744a65481919bc94f8a30e35e29 于 2026-11-04 16:44 Toronto 返回 succeeded、env_set_revision=6、MCP ready。正式自定义域名匿名读取 config：deliveryConfigured=false、registrationConfigured=false；reset-password 页面 200、club API 401。本地预览已停止。原私人 GitHub 推送首次被自动审批要求核验；通过既有 Git 凭据只读确认仓库 private、owner=Sherrylikeke、admin/push=true 后，按原授权正常推送 0570d3e 成功，没有强推或可见性修改。

## 更新规则

- 修改完成后更新事实、验收范围、日期与下一步；已知、待确认、历史快照分开。
- 不记录密钥、会话 Cookie、绕过令牌、私人日志或测试密码。
- 不用“构建成功”冒充真机/邮件/公开运行通过。
- 若新会话没有本仓库访问，先请求明确范围的目录授权，不绕过访问限制。
