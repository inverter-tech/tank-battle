# 坦克大战 (Tank Battle)

一个使用原生 HTML5 Canvas + JavaScript 实现的经典坦克大战游戏。

![坦克大战](./screenshot.png)

## 在线试玩

直接在浏览器中打开 `index.html` 即可开始游戏。

## 游戏玩法

- **目标**：保卫你的基地（红色三角形），消灭所有敌方坦克。
- **失败条件**：基地被摧毁，或玩家生命耗尽。
- **胜利条件**：消灭所有 20 辆敌方坦克。

## 操作说明

| 操作 | 按键 |
|------|------|
| 向上移动 | ↑ 或 W |
| 向下移动 | ↓ 或 S |
| 向左移动 | ← 或 A |
| 向右移动 | → 或 D |
| 射击 | 空格键 或 回车键 |

## 项目结构

```
tank-battle/
├── index.html       # 游戏入口页面
├── style.css        # 游戏样式
├── README.md        # 项目说明
└── js/
    ├── utils.js     # 工具函数与常量
    ├── input.js     # 键盘输入处理
    ├── bullet.js    # 子弹逻辑
    ├── map.js       # 地图生成与渲染
    ├── tank.js      # 坦克基类、玩家与敌人
    ├── ai.js        # 敌方坦克 AI
    └── game.js      # 游戏主循环与状态管理
```

## 特性

- 单人对战 AI 敌方坦克
- 经典砖墙、钢墙、基地元素
- 粒子爆炸效果
- 敌人出生保护、玩家无敌时间
- 得分、生命、剩余敌人数显示
- 响应式界面

## 本地运行

```bash
git clone https://github.com/kun_r/tank-battle.git
cd tank-battle
# 直接用浏览器打开 index.html 即可
```

## 技术栈

- HTML5 Canvas
- 原生 JavaScript（ES6+）
- CSS3

## 许可证

MIT License
