# 武夷山 · 九曲溪与天游峰 ｜ Wuyi Mountains

**[在线游览 · Live tour ↗](https://ironadd.github.io/wuyishan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/wuyishan-3d/releases/latest/download/wuyishan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

沿九曲溪乘筏经过玉女峰，登上天游峰俯看来时的河湾。<br>
[Drift along Nine-Bend Creek](https://ironadd.github.io/wuyishan-3d/#xingcun/walk/1/0) on a bamboo raft from Xingcun to the landing at Wuyi Palace. Climb to Tianyou Pavilion and pick out the bends you just passed.

[![从九曲溪南岸望向玉女峰](docs/preview.jpg)](https://ironadd.github.io/wuyishan-3d/)

从 [星村](https://ironadd.github.io/wuyishan-3d/#xingcun/walk/1/0) 坐上毛竹筏，沿九曲溪经过晒布岩、大藏峰和玉女峰，最后到达武夷宫码头。想俯瞰来时的水路，可以沿云窝的石径走到 [天游阁](https://ironadd.github.io/wuyishan-3d/#pavilion)。

## 两段筏游和四段陆路

| 路线 | 模型内长度 | 沿途 |
| --- | ---: | --- |
| [九曲行筏](https://ironadd.github.io/wuyishan-3d/#xingcun/walk/1/0) | 10,427 m | 从星村顺流向东，在水面上看两岸红褐色的岩壁 |
| [二曲短筏游](https://ironadd.github.io/wuyishan-3d/#jade/walk/2/0) | 1,273 m | 玉女峰、铁板嶂、大王峰、武夷宫码头 |
| [登天游峰](https://ironadd.github.io/wuyishan-3d/#academy/walk/3/0) | 1,136 m | 云窝、武夷精舍、茶洞、半山岩廊、一览台、天游阁 |
| [溪南茶田](https://ironadd.github.io/wuyishan-3d/#south/walk/4/0) | 321 m | 走到玉女峰正对岸的观景台 |
| [从宋街到武夷宫](https://ironadd.github.io/wuyishan-3d/#lane/walk/5/0) | 302 m | 武夷宫码头、茶楼、万春园、武夷宫 |
| [到止止庵](https://ironadd.github.io/wuyishan-3d/#temple/walk/6/0) | 376 m | 从万春园经过水光石，走到大王峰下 |

选择「乘筏」自动出发。链接可以直接打开一段路线并停在指定位置。按 W / S 前进和后退，按住 Shift 加速，拖动转头，Esc 退出。也可以用屏幕箭头，或在路线图上选择停靠点。自由观景时可用左右键切换 20 个机位，滚轮或双指缩放。按 H 可以收起界面。

## 造型与数据

- 局部坐标 X 向东，Y 向上，Z 向南，单位为米。以天游峰附近为中心，高度原点约为海拔 220 米。用 Copernicus GLO-30 生成地形，再按溪谷走势调整河床，构造丹霞崖壁、色带、竖向冲蚀沟槽和林冠。
- 竹筏逐根生成竹竿、绑扎和靠背椅。Web 版有动态水纹和随行竹筏。导出模型包含沿岸竹筏、山体核心区、建筑和游线，Blender 场景另有周边山脉和日光。网页的动态导览、界面和音响不随模型导出。
- 本项目由 AI 辅助创作。岩体、寺观、街巷、植被和河道按景观特征重建，位置和尺度有艺术化调整。模型里程只描述虚拟游线，不能作为测绘、实地导航或漂流依据。

## 本地运行

使用 Node.js 20 或更高版本。仓库带有处理好的高程与纹理。

```sh
npm ci
npm run dev
npm run build
npm run export
blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/wuyishan-3d.glb --samples 36 --width 1920
```

构建包含机位、河道、步道和模型网格测试。可单独执行 `npm test`。如需重新生成地形，在安装了 NumPy、Pillow 和 SciPy 的环境中依次运行 `python tools/terrain.py` 与 `python tools/shade.py`。发布模型使用 Blender 5.3 制作。

## 参考与许可

[国家林草局图文](https://www.forestry.gov.cn/c/www/lcdt/581151.jhtml) 和 [福建省政府资料](https://www.fujian.gov.cn/zwgk/ztzl/sxzygwzxsgzx/flsxkmh/202302/t20230224_6120288.htm) 用于比对景观与溪岸形态。地标位置参考 [Mapcarta](https://mapcarta.com/N1864142189) 和 [地标资料](https://mapcarta.com/N3677214600)，地图数据归 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 所有。参考照片未打包进项目。

原创代码和自制造型采用 [MIT](LICENSE)。Three.js 许可见 [THREE-LICENSE.txt](public/THREE-LICENSE.txt)。Copernicus DEM GLO-30 数据及衍生地形适用其[数据许可和署名要求](public/DATA.txt)，再分发时请一并保留说明。

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/longhushan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/longhushan.webp" alt="龙虎山 · Mount Longhu"><br><strong>龙虎山</strong><br><sub>Mount Longhu</sub></a><br><a href="https://github.com/ironadd/longhushan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/danxiashan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/danxiashan.webp" alt="丹霞山 · Mount Danxia"><br><strong>丹霞山</strong><br><sub>Mount Danxia</sub></a><br><a href="https://github.com/ironadd/danxiashan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/fujian-tulou-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/tulou.webp" alt="福建土楼 · He’an Lou"><br><strong>福建土楼</strong><br><sub>He’an Lou</sub></a><br><a href="https://github.com/ironadd/fujian-tulou-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
