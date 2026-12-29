import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { boats, water } from './rafts.js';
import { sandstone } from './danxia.js';
import { groves } from './groves.js';
import { architecture } from './architecture.js';
import { pave } from './paving.js';
import { trails, parts, walkwayHeight } from './route.js';
import { river, onBank } from './river.js';
import { seedRandom } from './height.js';

export function buildLandmarks({ scene, random, height }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  const { tree, banks, woodlands } = groves(g, m, height, scene);
  sandstone(g, m, random, tree, obstacles);
  banks();
  woodlands();
  architecture(g, m, random, obstacles, tree);
  pave(g, m, parts, random);
  const update = water(scene),
    ride = boats(scene, m, seedRandom(3448));
  const views = [];
  function spot(id, name, eye, target, desc, route = 0, close = false) {
    views.push({ id, name, eye, target, desc, route, close });
  }
  function raft(id, k, name, desc, route = 0) {
    const p = river[k],
      q = river[k + 7];
    spot(id, name, onBank(p, 0, 3.7), onBank(q, 0, 9), desc, route, true);
  }
  spot(
    'jade',
    '九曲溪与玉女峰',
    [592, -24, 1440],
    [669, 4, 1254],
    '从二曲南岸望向玉女峰。白色竖纹从峰顶垂到山脚，溪水沿岩壁转弯，竹筏顺流驶向大王峰。',
    1,
  );
  spot(
    'south',
    '溪南茶田',
    [774, 22, 1584],
    [798, -38, 1430],
    '一垄垄岩茶顺坡生长。沿茶园外的石径向西，可以到溪岸观景台。',
    3,
  );
  spot(
    'beach',
    '玉女峰观景台',
    [565, -36.42, 1438],
    [669, 0, 1254],
    '从竹筏靠近的浅滩辨认石柱。靠右的岩壁低些，左侧的山脊缓缓沉入林中。',
    3,
    true,
  );
  spot(
    'cliff',
    '铁板嶂',
    [900, 29, 1414],
    [885, 16, 1174],
    '横亘在玉女峰与大王峰之间的红色崖壁，像一扇挡在溪水转弯处的屏风。',
    1,
  );
  raft(
    'xingcun',
    134,
    '星村水路',
    '篙尖点开水面，竹筏离开星村。在筏游线路里可以随时暂停，转身看驶过的河湾。',
  );
  raft('eight', 254, '八曲平滩', '浅滩上水色渐淡。两岸的阔叶树贴近水面，石块偶尔从岸边露出。');
  raft('seven', 431, '七曲溪岸', '溪水从一排丹霞崖壁旁流过，山体的颜色随光照改变。');
  spot(
    'bend',
    '六曲回环',
    [-2280, 286, 1689],
    [-1880, -31, 910],
    '竹筏离开河谷平地，沿着山脚折向北面。打开游线图可以看到新旧两段水道靠得很近。',
  );
  spot(
    'five',
    '五曲丹山',
    [-1002, 249, -157],
    [-568, 15, 264],
    '从北面看溪水绕出的弧线。山崖上有浅色的风化痕迹和深暗的水渍。',
  );
  spot(
    'cang',
    '大藏峰',
    [-330, 34, 1019],
    [-377, 13, 644],
    '巨大的岩墙在四曲北岸升起，半山的横向层理被深浅不同的竖缝切开。',
  );
  spot(
    'four',
    '溪谷俯瞰',
    [491, 455, 1998],
    [0, 27, 560],
    '从高处看九曲溪绕山而行。切换到日出或黄昏，比较水面上的天色。',
  );
  spot(
    'academy',
    '武夷精舍',
    [-314, -4, 709],
    [-334, -13, 681],
    '沿石阶离开云窝，转到院落前。山径从精舍东侧绕过，穿过茶洞去天游峰。',
    2,
  );
  spot(
    'scree',
    '晒布岩',
    [-531, 110, 514],
    [-254, 85, 232],
    '斜阳落到岩面上，一束束浅色的竖纹向下延伸。',
    2,
  );
  spot(
    'half',
    '半山岩廊',
    [-88, 62, 314],
    [-57, 72, 292],
    '天游峰的上山路沿陡坡盘旋，从栏杆边向下看，可以循着溪水寻找来路。',
    2,
    true,
  );
  spot(
    'summit',
    '天游峰',
    [8, 315, 235],
    [89, -18, 722],
    '站到高处，近处的山脊与远处的河湾交叠。切换到巡游，继续看沿途的丹霞与溪水。',
    2,
  );
  spot(
    'pavilion',
    '天游阁',
    [0, 190, 11],
    [0, 192, -7],
    '最后一段石阶通向峰顶。转过屋脊，看层层山峦向北延伸。',
    2,
    true,
  );
  spot(
    'king',
    '大王峰',
    [1535, 193, 1561],
    [1365, 127, 800],
    '大王峰从一曲北岸升起，山顶平阔。较低的支脉在山腰围成台阶。',
    1,
  );
  spot(
    'lane',
    '宋街',
    [1828, -32.7, 1425],
    [1828, -33, 1379],
    '筏游到达终点，转入两列店铺之间，看白色山墙、木窗和红灯笼。',
    4,
    true,
  );
  spot(
    'palace',
    '武夷宫',
    [1750, -13, 1350],
    [1768, -32, 1285],
    '由宋街转入院落，从两翼殿宇之间走到武夷宫前。',
    4,
  );
  spot(
    'temple',
    '止止庵',
    [1496, 4, 1201],
    [1487, -2, 1171],
    '从万春园西行，沿山腰的小路穿过林地，来到大王峰下的止止庵。',
    5,
    true,
  );
  return { walk: trails[0].walk, views, trails, update, ride, obstacles, walkwayHeight };
}
