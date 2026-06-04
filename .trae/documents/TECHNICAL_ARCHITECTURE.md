## 1. 架构设计

```mermaid
graph TB
    subgraph 前端展示层["前端展示层"]
        A[React 18 + Vite]
        A1[React Router v6]
        A2[ECharts 可视化]
        A3[Framer Motion 动画]
        A4[TailwindCSS 样式]
    end

    subgraph 状态管理["状态管理"]
        B1[React Context - 用户状态]
        B2[React Context - 推荐数据]
        B3[React Context - AI对话]
    end

    subgraph 数据层["数据层"]
        C1[Mock数据 - 电影库]
        C2[Mock数据 - 用户行为]
        C3[Mock数据 - 社区动态]
        C4[LocalStorage - 用户偏好]
    end

    A --> B1
    A --> B2
    A --> B3
    B1 --> C4
    B2 --> C1
    B2 --> C2
    B3 --> C1
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **初始化工具**：`npm create vite@latest . -- --template react-ts`
- **样式方案**：TailwindCSS@3 + CSS自定义属性（CSS Variables）
- **路由**：React Router v6
- **动画**：Framer Motion
- **图表**：ECharts（暗色主题）
- **词云**：echarts-wordcloud 插件
- **图标**：Lucide React（线性图标）
- **后端**：无（第一版全前端，使用Mock数据）
- **数据库**：无（数据存储在JSON/TS文件中模拟）
- **部署**：Vite静态构建产物

## 3. 路由定义

| 路由 | 页面名称 | 用途 |
|------|----------|------|
| `/` | 首页 | 推荐瀑布流、Hero区、快速标签 |
| `/probe` | 电影探针 | 兴趣探测卡片交互、品味报告 |
| `/dashboard` | 数据洞察 | 数据驾驶舱、可视化图表大屏 |
| `/community` | 社交社区 | 动态流、话题、好友推荐 |
| `/soundtrack` | 原声空间 | 黑胶播放器、场景歌单 |

注：AI问答助手为全局浮动组件，不占用独立路由，所有页面均可唤起。

## 4. 组件树

```
App
├── Layout
│   ├── Navbar（顶部导航栏 - 毛玻璃）
│   │   ├── Logo
│   │   ├── NavLinks（首页/探针/数据/社区/原声）
│   │   ├── SearchBar
│   │   └── UserAvatar
│   ├── MainContent（路由出口）
│   │   ├── HomePage（首页）
│   │   │   ├── HeroSection（动态粒子背景 + 打字机）
│   │   │   ├── QuickTags（兴趣标签组）
│   │   │   ├── FeaturedBanner（今日精选横幅）
│   │   │   └── MovieGrid（推荐瀑布流）
│   │   │       └── MovieCard × N（电影卡片）
│   │   ├── ProbePage（电影探针）
│   │   │   ├── ProbeProgress（ε-贪婪进度条）
│   │   │   ├── ProbeCard（3D可滑动卡片）
│   │   │   ├── ProbeActions（按钮组）
│   │   │   └── TasteReport（品味报告弹窗）
│   │   ├── DashboardPage（数据洞察）
│   │   │   ├── StatCards（指标卡片组）
│   │   │   ├── TrendChart（趋势图）
│   │   │   ├── GenreBubble（类型气泡图）
│   │   │   ├── UserProfileChart（用户画像雷达图）
│   │   │   ├── MonitorPanel（效果监控面板）
│   │   │   └── WordCloud（词云）
│   │   ├── CommunityPage（社交社区）
│   │   │   ├── FeedList（动态流）
│   │   │   │   └── FeedCard × N（动态卡片）
│   │   │   ├── TopicCloud（话题标签云）
│   │   │   └── FriendSuggestions（好友推荐）
│   │   └── SoundtrackPage（原声空间）
│   │       ├── VinylPlayer（黑胶唱片播放器）
│   │       ├── SceneTags（场景标签组）
│   │       └── PlaylistPanel（歌单列表）
│   └── MiniPlayer（底部迷你播放器 - 全局）
├── AIAssistant（全局浮动AI助手）
│   ├── AIFloatingButton（浮动入口球体）
│   └── AIChatPanel（侧边对话面板）
│       ├── ChatMessages（消息列表）
│       │   ├── AIMessage（AI气泡 + 内嵌电影卡）
│       │   └── UserMessage（用户气泡）
│       ├── ChatInput（输入框 + 语音按钮）
│       └── ReverseSearch（反向搜索入口）
└── Modals
    ├── MovieDetailModal（电影详情弹窗）
    └── SharePosterModal（分享海报弹窗）
```

## 5. 数据模型

### 5.1 数据模型定义（TypeScript）

```typescript
// 电影数据
interface Movie {
  id: string;
  title: string;
  titleEn: string;
  year: number;
  poster: string;
  rating: number;
  duration: number;
  genres: string[];
  director: string;
  cast: string[];
  synopsis: string;
  tags: string[];
  popularity: number;
  soundtracks?: Soundtrack[];
}

// 推荐结果
interface Recommendation {
  movie: Movie;
  reason: string;
  reasonType: 'tag_match' | 'collaborative' | 'social' | 'trending';
  score: number;
}

// 歌单/原声
interface Soundtrack {
  id: string;
  title: string;
  artist: string;
  movieId: string;
  scene: string;
  duration: string;
  coverUrl: string;
}

// 场景歌单
interface ScenePlaylist {
  id: string;
  scene: string;
  label: string;
  soundtracks: Soundtrack[];
  accentColor: string;
}

// 社区动态
interface FeedItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  type: 'checkin' | 'review' | 'list_share';
  movie?: Movie;
  rating?: number;
  content: string;
  likes: number;
  comments: number;
  timestamp: string;
}

// 探针卡片
interface ProbeCard {
  movie: Movie;
  category: 'exploit' | 'explore';
}

// AI消息
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  movies?: Movie[];
  timestamp: string;
}
```

### 5.2 目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Layout.tsx
│   │   └── MiniPlayer.tsx
│   ├── ai/
│   │   ├── AIFloatingButton.tsx
│   │   ├── AIChatPanel.tsx
│   │   ├── ChatMessage.tsx
│   │   └── ChatInput.tsx
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── QuickTags.tsx
│   │   ├── FeaturedBanner.tsx
│   │   ├── MovieGrid.tsx
│   │   └── MovieCard.tsx
│   ├── probe/
│   │   ├── ProbeCard.tsx
│   │   ├── ProbeProgress.tsx
│   │   ├── ProbeActions.tsx
│   │   └── TasteReport.tsx
│   ├── dashboard/
│   │   ├── StatCards.tsx
│   │   ├── TrendChart.tsx
│   │   ├── GenreBubble.tsx
│   │   ├── UserProfileChart.tsx
│   │   ├── MonitorPanel.tsx
│   │   └── WordCloud.tsx
│   ├── community/
│   │   ├── FeedList.tsx
│   │   ├── FeedCard.tsx
│   │   ├── TopicCloud.tsx
│   │   └── FriendSuggestions.tsx
│   ├── soundtrack/
│   │   ├── VinylPlayer.tsx
│   │   ├── SceneTags.tsx
│   │   └── PlaylistPanel.tsx
│   └── shared/
│       ├── Modal.tsx
│       ├── MovieDetailModal.tsx
│       └── FloatingButton.tsx
├── pages/
│   ├── HomePage.tsx
│   ├── ProbePage.tsx
│   ├── DashboardPage.tsx
│   ├── CommunityPage.tsx
│   └── SoundtrackPage.tsx
├── data/
│   ├── movies.ts
│   ├── recommendations.ts
│   ├── soundtracks.ts
│   ├── feeds.ts
│   └── probeCards.ts
├── contexts/
│   ├── AIProvider.tsx
│   └── PlayerProvider.tsx
├── hooks/
│   ├── useTypewriter.ts
│   ├── useScrollAnimation.ts
│   └── useNumberAnimation.ts
├── types/
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```
