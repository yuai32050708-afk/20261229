<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>交通安全 3D 大冒險</title>
  <!-- 載入 Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- 載入 Google Fonts: Noto Sans TC -->
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">
  <!-- 載入 Three.js r128 -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    /* 全域字體與防選取、防捲動設定 */
    * {
      font-family: 'Noto Sans TC', sans-serif;
      box-sizing: border-box;
      user-select: none;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #87CEEB;
    }
    /* 3D 畫布容器 */
    #canvas-container {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 1;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    /* UI 覆蓋層 */
    .ui-layer {
      position: fixed;
      inset: 0;
      z-index: 10;
      pointer-events: none;
    }
    .pointer-events-auto {
      pointer-events: auto;
    }
    /* 卡通立體按鈕樣式 */
    .btn-cartoon {
      transition: transform 0.12s ease, box-shadow 0.12s ease;
      box-shadow: 0 6px 0 rgba(0,0,0,0.2);
    }
    .btn-cartoon:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 0 rgba(0,0,0,0.2);
    }
    .btn-cartoon:active {
      transform: translateY(4px);
      box-shadow: 0 2px 0 rgba(0,0,0,0.2);
    }
    /* 警告閃爍動畫 */
    @keyframes pulse-red {
      0%, 100% { transform: scale(1); background-color: rgba(239, 68, 68, 0.95); }
      50% { transform: scale(1.05); background-color: rgba(185, 28, 28, 0.95); }
    }
    .warning-pulse {
      animation: pulse-red 0.7s infinite;
    }
    /* 浮動動畫 */
    @keyframes float-y {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-8px); }
    }
    .float-anim {
      animation: float-y 2.8s ease-in-out infinite;
    }
    /* 玻璃擬態卡片 */
    .glass-card {
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(8px);
      border: 4px solid #ffffff;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
    }
    /* 方向鍵按鈕觸控友善樣式 */
    .dpad-btn {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.85);
      border: 3px solid #38bdf8;
      box-shadow: 0 4px 0 rgba(2, 132, 199, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: bold;
      color: #0284c7;
      cursor: pointer;
    }
    .dpad-btn:active {
      transform: translateY(3px);
      box-shadow: 0 1px 0 rgba(2, 132, 199, 0.4);
      background: #e0f2fe;
    }
    /* 自訂捲軸 */
    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-thumb {
      background: #94a3b8;
      border-radius: 3px;
    }
  </style>
</head>
<body>

  <!-- Three.js 3D 畫布容器 -->
  <div id="canvas-container"></div>

  <!-- UI 介面層 -->
  <div class="ui-layer flex flex-col justify-between p-4">

    <!-- 左上角：常駐角色資訊（關卡選擇與遊玩中顯示） -->
    <div id="player-hud" class="hidden pointer-events-auto self-start glass-card rounded-2xl px-4 py-3 flex items-center gap-3 max-w-xs">
      <div class="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-2xl shadow-inner border-2 border-white">
        🧑‍🚀
      </div>
      <div class="leading-tight">
        <div class="font-black text-slate-800 text-base flex items-center gap-2">
          <span id="hud-name">小安</span>
          <span id="hud-mode-badge" class="hidden text-xs bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full font-bold">行人</span>
        </div>
        <div id="hud-summary" class="text-xs text-slate-600 mt-0.5">短髮・T恤・短褲</div>
        <div id="hud-progress" class="text-xs font-bold text-emerald-600 mt-0.5">完成進度：0 / 4 關</div>
      </div>
    </div>

    <!-- 右上角：遊玩中紅綠燈與操作提示 -->
    <div id="play-status-hud" class="hidden pointer-events-auto fixed top-4 right-4 glass-card rounded-2xl px-4 py-2.5 flex items-center gap-3">
      <div class="flex flex-col items-center gap-1 bg-slate-800 p-1.5 rounded-xl border-2 border-slate-600">
        <div id="ui-light-red" class="w-4 h-4 rounded-full bg-red-900 transition-colors"></div>
        <div id="ui-light-yellow" class="w-4 h-4 rounded-full bg-amber-900 transition-colors"></div>
        <div id="ui-light-green" class="w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] transition-colors"></div>
      </div>
      <div class="text-sm font-bold text-slate-700">
        <div id="level-title-hud" class="text-sky-600 font-black">關卡 1：行人安全</div>
        <div id="level-hint-hud" class="text-xs text-slate-500 mt-0.5">方向鍵 / WASD 移動，前往前方路口</div>
      </div>
    </div>

    <!-- 畫面 1：開頭畫面（Title Screen） -->
    <div id="screen-title" class="pointer-events-auto fixed inset-0 flex flex-col items-center justify-center p-4">
      <div class="text-center float-anim mb-8">
        <div class="inline-block bg-amber-400 text-amber-950 font-black text-sm px-4 py-1 rounded-full shadow-md mb-3 border-2 border-white">
          🚦 台灣交通規則互動學習
        </div>
        <h1 class="text-5xl md:text-7xl font-black text-white drop-shadow-[0_6px_0_rgba(14,116,144,0.9)] tracking-wide">
          交通安全 3D 大冒險
        </h1>
      </div>
      <button id="btn-start-game" class="btn-cartoon bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-white font-black text-2xl md:text-3xl px-12 py-5 rounded-3xl border-4 border-white cursor-pointer">
        🎮 遊戲開始
      </button>
    </div>

    <!-- 畫面 2：引導者介紹與角色設定畫面（Character Setup） -->
    <div id="screen-setup" class="hidden pointer-events-auto fixed inset-0 flex flex-col md:flex-row items-center justify-between p-4 md:p-8 gap-4">
      <!-- 左側：引導者對話 + 角色設定面板 -->
      <div class="glass-card rounded-3xl p-5 w-full md:w-[440px] max-h-[90vh] overflow-y-auto flex flex-col gap-4">
        <!-- 引導者對話框 -->
        <div class="flex items-start gap-3 bg-sky-50 border-2 border-sky-200 rounded-2xl p-3">
          <div class="w-12 h-12 shrink-0 rounded-full bg-amber-300 border-2 border-white shadow flex items-center justify-center text-2xl">
            👮‍♀️
          </div>
          <div>
            <div class="text-xs font-black text-sky-700">交通小導遊・樂樂</div>
            <p class="text-sm font-bold text-slate-700 mt-0.5 leading-snug">
              「這是一款認識交通安全的遊戲！先輸入你的名字並搭配專屬穿搭吧！」
            </p>
          </div>
        </div>

        <!-- 角色名字 -->
        <div>
          <label class="block text-sm font-black text-slate-700 mb-1">✏️ 角色名字</label>
          <input id="input-player-name" type="text" maxlength="10" value="小安" placeholder="請輸入名字"
            class="w-full px-4 py-2 rounded-xl border-2 border-sky-300 focus:border-sky-500 focus:outline-none font-bold text-slate-800 bg-white" />
        </div>

        <!-- 頭髮長短與眼睛顏色 -->
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-black text-slate-600 mb-1">💇 頭髮長短</label>
            <div class="flex gap-2">
              <button data-hair="short" class="opt-hair flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-sky-500 bg-sky-500 text-white cursor-pointer">短髮</button>
              <button data-hair="long" class="opt-hair flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-slate-300 bg-white text-slate-700 cursor-pointer">長髮</button>
            </div>
          </div>
          <div>
            <label class="block text-xs font-black text-slate-600 mb-1">👀 眼睛顏色</label>
            <div class="flex gap-1.5 items-center pt-0.5">
              <button data-eye="#1e293b" class="opt-eye w-7 h-7 rounded-full bg-slate-800 ring-2 ring-offset-2 ring-sky-500 cursor-pointer"></button>
              <button data-eye="#2563eb" class="opt-eye w-7 h-7 rounded-full bg-blue-600 cursor-pointer"></button>
              <button data-eye="#92400e" class="opt-eye w-7 h-7 rounded-full bg-amber-800 cursor-pointer"></button>
              <button data-eye="#059669" class="opt-eye w-7 h-7 rounded-full bg-emerald-600 cursor-pointer"></button>
            </div>
          </div>
        </div>

        <!-- 上衣樣式與顏色 -->
        <div>
          <label class="block text-xs font-black text-slate-600 mb-1">👕 上衣樣式</label>
          <div class="flex gap-2 mb-2">
            <button data-top-style="tshirt" class="opt-top-style flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-sky-500 bg-sky-500 text-white cursor-pointer">T恤</button>
            <button data-top-style="hoodie" class="opt-top-style flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-slate-300 bg-white text-slate-700 cursor-pointer">帽T</button>
            <button data-top-style="stripe" class="opt-top-style flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-slate-300 bg-white text-slate-700 cursor-pointer">條紋衫</button>
          </div>
          <div class="flex gap-2 items-center">
            <span class="text-xs font-bold text-slate-500">顏色：</span>
            <button data-top-color="#3b82f6" class="opt-top-color w-7 h-7 rounded-full bg-blue-500 ring-2 ring-offset-2 ring-sky-500 cursor-pointer"></button>
            <button data-top-color="#ef4444" class="opt-top-color w-7 h-7 rounded-full bg-red-500 cursor-pointer"></button>
            <button data-top-color="#f59e0b" class="opt-top-color w-7 h-7 rounded-full bg-amber-500 cursor-pointer"></button>
            <button data-top-color="#10b981" class="opt-top-color w-7 h-7 rounded-full bg-emerald-500 cursor-pointer"></button>
            <button data-top-color="#ec4899" class="opt-top-color w-7 h-7 rounded-full bg-pink-500 cursor-pointer"></button>
            <button data-top-color="#8b5cf6" class="opt-top-color w-7 h-7 rounded-full bg-violet-500 cursor-pointer"></button>
          </div>
        </div>

        <!-- 下裝樣式與顏色 -->
        <div>
          <label class="block text-xs font-black text-slate-600 mb-1">👖 下裝樣式</label>
          <div class="flex gap-2 mb-2">
            <button data-bottom-style="shorts" class="opt-bottom-style flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-sky-500 bg-sky-500 text-white cursor-pointer">短褲</button>
            <button data-bottom-style="pants" class="opt-bottom-style flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-slate-300 bg-white text-slate-700 cursor-pointer">長褲</button>
            <button data-bottom-style="skirt" class="opt-bottom-style flex-1 py-1.5 rounded-xl font-bold text-xs border-2 border-slate-300 bg-white text-slate-700 cursor-pointer">裙子</button>
          </div>
          <div class="flex gap-2 items-center">
            <span class="text-xs font-bold text-slate-500">顏色：</span>
            <button data-bottom-color="#1e293b" class="opt-bottom-color w-7 h-7 rounded-full bg-slate-800 ring-2 ring-offset-2 ring-sky-500 cursor-pointer"></button>
            <button data-bottom-color="#2563eb" class="opt-bottom-color w-7 h-7 rounded-full bg-blue-600 cursor-pointer"></button>
            <button data-bottom-color="#d97706" class="opt-bottom-color w-7 h-7 rounded-full bg-amber-600 cursor-pointer"></button>
            <button data-bottom-color="#be123c" class="opt-bottom-color w-7 h-7 rounded-full bg-rose-700 cursor-pointer"></button>
            <button data-bottom-color="#0f766e" class="opt-bottom-color w-7 h-7 rounded-full bg-teal-700 cursor-pointer"></button>
          </div>
        </div>

        <!-- 前往關卡選擇 -->
        <button id="btn-to-levels" class="btn-cartoon mt-1 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white font-black text-lg py-3.5 rounded-2xl border-4 border-white cursor-pointer">
          🚀 選擇你想挑戰的關卡！
        </button>
      </div>

      <!-- 右側提示標籤（讓 3D 角色即時預覽區域保持開闊） -->
      <div class="hidden md:flex flex-col items-center justify-end h-full pb-8 pr-16">
        <div class="glass-card rounded-2xl px-5 py-2 font-black text-slate-700 text-sm">
          ✨ 3D 角色即時預覽（會隨設定立刻換裝喔！）
        </div>
      </div>
    </div>

    <!-- 畫面 3：關卡選擇畫面（Level Select） -->
    <div id="screen-levels" class="hidden pointer-events-auto fixed inset-0 flex flex-col items-center justify-center p-4">
      <div class="glass-card rounded-3xl p-6 max-w-4xl w-full">
        <div class="text-center mb-6">
          <h2 class="text-3xl font-black text-slate-800">🎯 請選擇要挑戰的交通安全關卡</h2>
          <p class="text-sm font-bold text-slate-500 mt-1">完成所有 4 個關卡即可獲得過關證書與總成績！</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="level-cards-container">
          <!-- 關卡 1 -->
          <button data-level="1" class="level-card btn-cartoon bg-gradient-to-b from-emerald-50 to-emerald-100 border-4 border-emerald-400 rounded-3xl p-4 text-left flex flex-col justify-between cursor-pointer relative overflow-hidden">
            <div class="level-badge hidden absolute top-2 right-2 bg-emerald-500 text-white text-xs font-black px-2 py-1 rounded-full">✓ 已完成</div>
            <div class="text-5xl mb-2">🚶</div>
            <div>
              <div class="text-xs font-black text-emerald-700">關卡 1</div>
              <div class="text-lg font-black text-slate-800">行人安全挑戰</div>
              <div class="text-xs text-slate-600 mt-1">走人行道與斑馬線，看懂號誌平安過馬路。</div>
            </div>
            <div class="level-score mt-3 text-xs font-black text-emerald-700 bg-white/80 rounded-xl px-2 py-1 text-center">尚未挑戰</div>
          </button>

          <!-- 關卡 2 -->
          <button data-level="2" class="level-card btn-cartoon bg-gradient-to-b from-sky-50 to-sky-100 border-4 border-sky-400 rounded-3xl p-4 text-left flex flex-col justify-between cursor-pointer relative overflow-hidden">
            <div class="level-badge hidden absolute top-2 right-2 bg-emerald-500 text-white text-xs font-black px-2 py-1 rounded-full">✓ 已完成</div>
            <div class="text-5xl mb-2">🚲</div>
            <div>
              <div class="text-xs font-black text-sky-700">關卡 2</div>
              <div class="text-lg font-black text-slate-800">腳踏車安全挑戰</div>
              <div class="text-xs text-slate-600 mt-1">騎腳踏車道，過斑馬線自動下車牽車！</div>
            </div>
            <div class="level-score mt-3 text-xs font-black text-sky-700 bg-white/80 rounded-xl px-2 py-1 text-center">尚未挑戰</div>
          </button>

          <!-- 關卡 3 -->
          <button data-level="3" class="level-card btn-cartoon bg-gradient-to-b from-amber-50 to-amber-100 border-4 border-amber-400 rounded-3xl p-4 text-left flex flex-col justify-between cursor-pointer relative overflow-hidden">
            <div class="level-badge hidden absolute top-2 right-2 bg-emerald-500 text-white text-xs font-black px-2 py-1 rounded-full">✓ 已完成</div>
            <div class="text-5xl mb-2">🛵</div>
            <div>
              <div class="text-xs font-black text-amber-700">關卡 3</div>
              <div class="text-lg font-black text-slate-800">機車安全挑戰</div>
              <div class="text-xs text-slate-600 mt-1">遵守道路方向不可逆向，注意待轉與死角。</div>
            </div>
            <div class="level-score mt-3 text-xs font-black text-amber-700 bg-white/80 rounded-xl px-2 py-1 text-center">尚未挑戰</div>
          </button>

          <!-- 關卡 4 -->
          <button data-level="4" class="level-card btn-cartoon bg-gradient-to-b from-rose-50 to-rose-100 border-4 border-rose-400 rounded-3xl p-4 text-left flex flex-col justify-between cursor-pointer relative overflow-hidden">
            <div class="level-badge hidden absolute top-2 right-2 bg-emerald-500 text-white text-xs font-black px-2 py-1 rounded-full">✓ 已完成</div>
            <div class="text-5xl mb-2">🚗</div>
            <div>
              <div class="text-xs font-black text-rose-700">關卡 4</div>
              <div class="text-lg font-black text-slate-800">汽車安全挑戰</div>
              <div class="text-xs text-slate-600 mt-1">不逆向行駛，養成禮讓行人與繫安全帶習慣。</div>
            </div>
            <div class="level-score mt-3 text-xs font-black text-rose-700 bg-white/80 rounded-xl px-2 py-1 text-center">尚未挑戰</div>
          </button>
        </div>
      </div>
    </div>

    <!-- 遊戲中動態提示：逆向警告 / 下車牽車 -->
    <div id="warning-banner" class="hidden fixed top-24 left-1/2 -translate-x-1/2 z-30 warning-pulse text-white font-black text-xl md:text-2xl px-8 py-4 rounded-3xl border-4 border-white shadow-2xl text-center">
      <div>⚠️ 警告！逆向行駛中！</div>
      <div class="text-sm mt-1">請立刻掉頭，否則 <span id="wrong-way-countdown" class="text-amber-300 text-2xl mx-1">5</span> 秒後傳送回起點！</div>
    </div>

    <div id="toast-banner" class="hidden fixed top-24 left-1/2 -translate-x-1/2 z-30 bg-sky-600/95 text-white font-black text-lg px-6 py-3 rounded-2xl border-2 border-white shadow-xl transition-all">
      🚶 已進入斑馬線，自動切換為「下車牽車」模式！
    </div>

    <!-- 答題介面（Quiz Modal） -->
    <div id="screen-quiz" class="hidden pointer-events-auto fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div class="glass-card rounded-3xl p-5 md:p-6 max-w-2xl w-full flex flex-col gap-4">
        <!-- 頂部進度 -->
        <div class="flex items-center justify-between border-b-2 border-slate-200 pb-2">
          <span id="quiz-level-label" class="bg-sky-500 text-white font-black text-xs px-3 py-1 rounded-full">關卡 1：行人安全</span>
          <span id="quiz-progress-label" class="font-black text-slate-600 text-sm">第 1 / 5 題</span>
        </div>

        <!-- 提問者區塊 -->
        <div class="flex items-start gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
          <div id="quiz-asker-avatar" class="w-14 h-14 shrink-0 rounded-full bg-amber-300 border-2 border-white shadow flex items-center justify-center text-3xl">
            🧑‍🏫
          </div>
          <div>
            <div id="quiz-asker-name" class="text-xs font-black text-amber-700">提問者：斑馬老師</div>
            <h3 id="quiz-question-text" class="text-lg font-black text-slate-800 mt-1 leading-snug">題目載入中...</h3>
          </div>
        </div>

        <!-- 選項按鈕 -->
        <div id="quiz-options" class="grid grid-cols-1 gap-2.5"></div>

        <!-- 回饋訊息 -->
        <div id="quiz-feedback" class="hidden rounded-2xl p-3 font-bold text-sm text-center"></div>

        <!-- 提示者區塊 -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-3 bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3">
          <div class="flex items-center gap-2">
            <div id="quiz-hinter-avatar" class="w-10 h-10 shrink-0 rounded-full bg-emerald-300 border-2 border-white flex items-center justify-center text-xl">
              🦊
            </div>
            <div class="text-xs">
              <div id="quiz-hinter-name" class="font-black text-emerald-700">提示者：綠燈小狐</div>
              <div id="quiz-hint-text" class="font-bold text-slate-600 hidden mt-0.5">提示內容</div>
            </div>
          </div>
          <button id="btn-show-hint" class="btn-cartoon shrink-0 bg-emerald-500 text-white font-black text-xs px-4 py-2 rounded-xl border-2 border-white cursor-pointer">
            💡 看小提示
          </button>
        </div>

        <!-- 下一題按鈕 -->
        <button id="btn-next-question" class="hidden btn-cartoon w-full bg-sky-500 text-white font-black text-base py-3 rounded-2xl border-2 border-white cursor-pointer">
          下一題 ➜
        </button>
      </div>
    </div>

    <!-- 遊玩時中間下方：「結束參觀」按鈕（答完 5 題後顯示） -->
    <div id="free-roam-bar" class="hidden pointer-events-auto fixed bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
      <div class="bg-white/90 text-emerald-700 font-black text-sm px-4 py-1.5 rounded-full shadow border-2 border-emerald-400">
        🎉 答題完成！你可以繼續在街道上自由參觀
      </div>
      <button id="btn-finish-visit" class="btn-cartoon bg-gradient-to-b from-amber-400 to-orange-500 text-white font-black text-xl px-10 py-3.5 rounded-2xl border-4 border-white cursor-pointer">
        🏁 結束參觀
      </button>
    </div>

    <!-- 行動裝置/滑鼠虛擬方向鍵（遊玩中顯示於左下角） -->
    <div id="mobile-dpad" class="hidden pointer-events-auto fixed bottom-5 left-5 z-20 flex flex-col items-center gap-1.5">
      <button class="dpad-btn" data-dir="up">▲</button>
      <div class="flex gap-1.5">
        <button class="dpad-btn" data-dir="left">◀</button>
        <button class="dpad-btn" data-dir="down">▼</button>
        <button class="dpad-btn" data-dir="right">▶</button>
      </div>
    </div>

    <!-- 畫面 4：結束畫面（Ending Screen） -->
    <div id="screen-ending" class="hidden pointer-events-auto fixed inset-0 bg-sky-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div class="glass-card rounded-3xl p-6 md:p-8 max-w-xl w-full text-center flex flex-col items-center gap-4">
        <div class="w-20 h-20 rounded-full bg-amber-300 border-4 border-white shadow-lg flex items-center justify-center text-5xl float-anim">
          👮‍♀️
        </div>
        <h2 class="text-2xl md:text-3xl font-black text-slate-800">
          恭喜完成交通安全的所有關卡！
        </h2>
        <p class="text-sm font-bold text-slate-600">
          交通小導遊・樂樂：「恭喜完成交通安全的所有關卡，這是你本次遊玩的成績！」
        </p>

        <!-- 成績卡 -->
        <div class="grid grid-cols-2 gap-4 w-full">
          <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4">
            <div class="text-xs font-black text-sky-600">⏱️ 總遊玩時間</div>
            <div id="end-time" class="text-2xl font-black text-slate-800 mt-1">00:00</div>
          </div>
          <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4">
            <div class="text-xs font-black text-emerald-600">🎯 總答對率</div>
            <div id="end-accuracy" class="text-2xl font-black text-slate-800 mt-1">100%</div>
          </div>
        </div>

        <!-- 隨機鼓勵與標語 -->
        <div class="w-full bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 text-sm">
          <div id="end-encourage" class="font-bold text-amber-800">你真是交通安全小達人！</div>
          <div id="end-slogan" class="font-black text-rose-600 mt-1 text-base">「慢一點，平安多一點！」</div>
        </div>

        <p class="font-black text-slate-700 text-lg">感謝您的遊玩，掰掰~ 👋</p>

        <div class="flex gap-4 w-full mt-1">
          <button id="btn-replay" class="btn-cartoon flex-1 bg-emerald-500 text-white font-black text-lg py-3.5 rounded-2xl border-4 border-white cursor-pointer">
            🔄 再次遊玩
          </button>
          <button id="btn-quit" class="btn-cartoon flex-1 bg-rose-500 text-white font-black text-lg py-3.5 rounded-2xl border-4 border-white cursor-pointer">
            👋 結束遊戲
          </button>
        </div>
      </div>
    </div>

    <!-- 畫面 5：結束遊戲感謝畫面 -->
    <div id="screen-goodbye" class="hidden pointer-events-auto fixed inset-0 bg-gradient-to-b from-sky-400 to-emerald-400 flex flex-col items-center justify-center p-6 text-center z-50">
      <div class="text-7xl mb-4 float-anim">🚦✨</div>
      <h2 class="text-4xl font-black text-white drop-shadow mb-3">謝謝你的參與！</h2>
      <p class="text-white font-bold text-lg mb-8">記得每天出門都要遵守交通規則，平平安安出門，快快樂樂回家！</p>
      <button id="btn-back-to-title" class="btn-cartoon bg-white text-sky-600 font-black text-xl px-8 py-4 rounded-2xl cursor-pointer">
        回到首頁
      </button>
    </div>

  </div>

  <script>
    // =========================================================================
    // 1. 遊戲題庫資料（台灣交通規則繁體中文，每關 8 題，隨機抽 5 題）
    // =========================================================================
    const LEVEL_DATA = {
      1: {
        name: '行人安全挑戰',
        modeName: '行人',
        asker: { name: '提問者：斑馬老師', avatar: '🧑‍🏫' },
        hinter: { name: '提示者：綠燈小狐', avatar: '🦊' },
        questions: [
          { q: '行人過馬路時，應該走在哪一個地方最安全？', opts: ['斑馬線（行人穿越道）', '馬路中間隨意穿越', '快車道旁'], ans: 0, hint: '地面上有白色條紋的地方就是專為行人設計的！' },
          { q: '看到行人專用號誌的「小綠人」正在倒數而且快閃爍了，該怎麼辦？', opts: ['加快衝過去', '停在人行道等下一次綠燈', '邊滑手機邊慢走'], ans: 1, hint: '時間不夠時，安全第一，等下一輪綠燈再過喔。' },
          { q: '過馬路走到斑馬線上時，眼睛應該注意哪裡？', opts: ['只看手機螢幕', '低頭看地上數格子', '左右查看是否有來車與轉彎車'], ans: 2, hint: '即使綠燈也要小心轉彎車輛！' },
          { q: '如果路邊沒有設置人行道，行人應該怎麼走比較安全？', opts: ['靠邊並盡量面對來車方向行走', '走在馬路正中央', '背對來車並戴耳機大聲聽歌'], ans: 0, hint: '面對來車可以提早看到車子並閃避。' },
          { q: '晚上出門走路時，穿什麼顏色的衣服更容易被駕駛看到？', opts: ['全黑色', '深咖啡色', '亮色系或反光材質衣服'], ans: 2, hint: '越明亮、越反光，駕駛在遠處就越容易注意到你。' },
          { q: '在沒有紅綠燈的路口，想過馬路時應該怎麼做？', opts: ['直接跑過去', '停下來舉手或示意，確認車子停下禮讓再過', '躲在大型車後面走'], ans: 1, hint: '讓駕駛明確看到你想過馬路的意圖很重要！' },
          { q: '大型遊覽車或貨車在轉彎時，行人應該保持什麼距離？', opts: ['盡量靠近車輪旁', '保持遠離的距離，避免進入視線死角與內輪差', '拍打車身提醒司機'], ans: 1, hint: '大車轉彎會產生「內輪差」，非常危險。' },
          { q: '撐雨傘過馬路時，以下哪個行為是正確的？', opts: ['把雨傘壓低遮住視線', '提高雨傘保持視線清楚，左右察看來車', '邊跑邊轉雨傘'], ans: 1, hint: '雨天視線不佳，更要把傘舉高看清楚路況。' }
        ]
      },
      2: {
        name: '腳踏車安全挑戰',
        modeName: '腳踏車',
        asker: { name: '提問者：單車阿伯', avatar: '🚴‍♂️' },
        hinter: { name: '提示者：鈴鐺貓頭鷹', avatar: '🦉' },
        questions: [
          { q: '騎腳踏車經過斑馬線過馬路時，最安全的做法是什麼？', opts: ['高速騎過去', '下車用「牽車」方式走過斑馬線', '單手騎車邊揮手'], ans: 1, hint: '斑馬線主要是給行人走的，下車牽車最安全也最守法！' },
          { q: '騎腳踏車時，應該行駛在哪裡？', opts: ['快車道中央', '腳踏車專用道或靠右慢車道', '逆向人行道'], ans: 1, hint: '綠色鋪面的就是腳踏車專用道喔。' },
          { q: '天色昏暗或晚上騎腳踏車時，應該開啟什麼設備？', opts: ['不用開燈，靠路燈就好', '開啟前燈與後警示燈（或反光片）', '用手電筒照對向駕駛眼睛'], ans: 1, hint: '讓前後方的車輛都能清楚看見你的位置。' },
          { q: '騎腳踏車想要轉彎時，正確的習慣是什麼？', opts: ['突然直接轉彎', '先回頭查看後方來車並提前打手勢示意', '閉上眼睛轉'], ans: 1, hint: '提前預告你的動向，讓後方騎士或汽車能反應。' },
          { q: '以下哪一種裝備可以保護騎腳踏車時的頭部安全？', opts: ['安全帽', '鴨舌帽', '太陽眼鏡'], ans: 0, hint: '摔倒時頭部最脆弱，戴好這頂帽子最關鍵。' },
          { q: '騎腳踏車在路上可以「並排聊天」騎車嗎？', opts: ['可以，這樣比較熱鬧', '不可以，應單排依序靠右騎行', '只有綠燈時可以'], ans: 1, hint: '並排會佔用車道，容易發生擦撞。' },
          { q: '騎腳踏車遇到「紅燈」時，應該怎麼做？', opts: ['趁沒車偷騎過去', '停在停止線後方等待綠燈', '騎上斑馬線繞過去'], ans: 1, hint: '腳踏車屬於慢車，一樣要遵守紅綠燈號誌喔。' },
          { q: '騎腳踏車前，應該簡單檢查哪兩個重要部位？', opts: ['煞車與輪胎氣壓', '車鈴聲音大不大與顏色', '坐墊是不是新的'], ans: 0, hint: '煞車不靈光或輪胎沒氣都非常危險。' }
        ]
      },
      3: {
        name: '機車安全挑戰',
        modeName: '機車',
        asker: { name: '提問者：鐵馬警官', avatar: '👮' },
        hinter: { name: '提示者：安全帽小熊', avatar: '🐻' },
        questions: [
          { q: '騎機車時看到路口有「兩段式左轉」藍底白字標誌，應該怎麼做？', opts: ['直接從內側車道左轉', '先靠右行駛至待轉區，等橫向綠燈再直行', '騎上人行道左轉'], ans: 1, hint: '台灣許多路口規定機車需在「待轉區」進行兩段式左轉。' },
          { q: '騎機車可以逆向行駛嗎？', opts: ['沒車就可以逆向', '絕對不行，逆向非常容易發生對撞事故', '只逆向一小段可以'], ans: 1, hint: '逆向行駛不僅違規，對自己與他人都極度危險！' },
          { q: '騎機車與「大貨車、公車」並行時，最應該注意什麼？', opts: ['緊貼在車側邊超車', '遠離大車，避開其視線死角與內輪差', '按喇叭催促大車讓路'], ans: 1, hint: '大車駕駛常常看不到車身兩側與前方的機車。' },
          { q: '騎機車接近斑馬線，且看到有行人正在過馬路時，該怎麼辦？', opts: ['加快速度搶先通過', '減速並完全停下，禮讓行人優先通過', '猛按喇叭叫行人快走'], ans: 1, hint: '路口「停讓行人」是台灣非常重要的交通規定！' },
          { q: '騎機車時，安全帽的正確戴法是什麼？', opts: ['隨便掛在後視鏡上', '戴好並確實扣上安全帽頤帶', '只蓋在頭頂上不扣帶子'], ans: 1, hint: '沒扣帶子發生碰撞時，安全帽會飛出去失去保護力。' },
          { q: '下雨天騎機車時，以下哪個做法比較安全？', opts: ['放慢速度並拉長煞車距離，避開標線與鐵蓋', '騎得比平常更快趕回家', '一手撐傘一手催油門'], ans: 0, hint: '雨天地面濕滑，白色標線與水溝蓋特別容易打滑。' },
          { q: '機車可以騎在「禁行機車」的快車道上嗎？', opts: ['可以，只要騎很快', '不可以，應遵守道路標字行駛於合法車道', '只有晚上可以'], ans: 1, hint: '地上寫有「禁行機車」的車道不可違規駛入。' },
          { q: '騎機車在路口遇到「閃黃燈」時，代表什麼意思？', opts: ['加速衝過去', '減速慢行，注意左右來車', '完全不能動'], ans: 1, hint: '閃黃燈是「警告」號誌，提醒你要減速小心。' }
        ]
      },
      4: {
        name: '汽車安全挑戰',
        modeName: '汽車',
        asker: { name: '提問者：駕駛長大象', avatar: '🐘' },
        hinter: { name: '提示者：安全帶企鵝', avatar: '🐧' },
        questions: [
          { q: '汽車駕駛與乘客上車後，第一件必須做的安全動作是什麼？', opts: ['先滑手機', '確實繫好安全帶', '打開車窗吹風'], ans: 1, hint: '前座與後座乘客依法都必須繫上安全帶喔！' },
          { q: '開車遇到沒有紅綠燈的斑馬線，且有行人準備通過時，應如何處理？', opts: ['減速停讓行人先過', '直接開過去', '閃大燈提醒行人等一下'], ans: 0, hint: '「停讓行人」是駕駛最基本的責任與美德。' },
          { q: '開車時如果發現自己不小心走錯路，想要掉頭可以立刻在「雙黃線」迴轉嗎？', opts: ['可以，沒車就好', '不可以，雙黃線禁止跨越與迴轉', '打雙黃燈就可以迴轉'], ans: 1, hint: '應往前開到允許迴轉的路口或繞路，不可跨越雙黃線。' },
          { q: '開車停在路邊要開門下車時，使用哪一種開門方式最安全？', opts: ['用右手（遠端手）轉身看後方來車再兩段式開門', '直接用力把門推到最開', '看前面沒車就直接開門'], ans: 0, hint: '這就是有名的「荷蘭式開門法」，能避免擊落後方騎士！' },
          { q: '開車在路上可以邊開車邊拿著手機傳訊息嗎？', opts: ['可以，等紅燈時也不算違規', '不可以，會嚴重分散注意力造成危險', '只要開慢一點就可以'], ans: 1, hint: '分心駕駛非常危險，需停車在安全處再使用手機。' },
          { q: '喝酒之後可以開車嗎？', opts: ['喝一點點沒關係', '絕對不行，酒駕違法且危害生命安全', '只要開在鄉下小路就可以'], ans: 1, hint: '「喝酒不開車，開車不喝酒」是鐵律！' },
          { q: '汽車行經學校附近或「當心兒童」標誌路段時，應該怎麼做？', opts: ['放慢車速，隨時準備煞車注意兒童動向', '按喇叭嚇跑小朋友', '維持高速通過'], ans: 0, hint: '小朋友身形較小且容易突然衝出，一定要減速慢行。' },
          { q: '在高速公路上行駛時，最應該與前車保持什麼？', opts: ['盡量貼近前車尾', '安全的跟車距離，預留煞車反應時間', '一直變換車道超車'], ans: 1, hint: '車速越快，煞車距離就需要越長。' }
        ]
      }
    };

    // 隨機鼓勵語與交通安全標語
    const ENCOURAGEMENTS = [
      '你的交通安全知識超級棒！',
      '太厲害了，你是大家的安全小榜樣！',
      '每一題都認真思考，表現一百分！',
      '把這些規則記在心裡，每天都能平安快樂！'
    ];
    const SLOGANS = [
      '「慢一點，平安多一點！」',
      '「路口停看聽，安全一路行！」',
      '「禮讓行人一步，幸福更進一步！」',
      '「不搶黃燈、不闖紅燈，平平安安回到家！」'
    ];

    // =========================================================================
    // 2. 全域遊戲狀態（Game State）
    // =========================================================================
    const state = {
      screen: 'title', // title, setup, levels, playing, ending, goodbye
      currentLevel: null,
      playerName: '小安',
      appearance: {
        hair: 'short',
        eye: '#1e293b',
        topStyle: 'tshirt',
        topColor: '#3b82f6',
        bottomStyle: 'shorts',
        bottomColor: '#1e293b'
      },
      // 紀錄每關進度與分數
      progress: {
        1: { done: false, correct: 0, total: 5 },
        2: { done: false, correct: 0, total: 5 },
        3: { done: false, correct: 0, total: 5 },
        4: { done: false, correct: 0, total: 5 }
      },
      startTime: null,
      // 關卡遊玩狀態
      quizActive: false,
      quizCompletedInLevel: false,
      currentQuestions: [],
      currentQuestionIdx: 0,
      currentLevelCorrect: 0,
      // 載具與逆向計時
      isWalkingBike: false,
      wrongWayTimer: 0,
      // 紅綠燈狀態
      trafficLightPhase: 'green', // green, yellow, red
      trafficLightTimer: 0,
      // 鍵盤按鍵狀態
      keys: { up: false, down: false, left: false, right: false }
    };

    // =========================================================================
    // 3. Three.js 場景、光照、攝影機與渲染器初始化
    // =========================================================================
    const container = document.getElementById('canvas-container');
    // 建立 3D 場景並設定明亮的藍天背景與霧氣效果
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.FogExp2(0x87CEEB, 0.008);

    // 建立透視攝影機
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 300);
    camera.position.set(0, 12, 22);

    // 建立 WebGL 渲染器並開啟抗鋸齒與陰影
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 環境半球光（天空藍 + 地面暖色反射）
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x88cc88, 0.85);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    // 主太陽光（平行光，產生柔和陰影）
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
    dirLight.position.set(30, 55, 25);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 150;
    dirLight.shadow.camera.left = -50;
    dirLight.shadow.camera.right = 50;
    dirLight.shadow.camera.top = 50;
    dirLight.shadow.camera.bottom = -50;
    scene.add(dirLight);

    // =========================================================================
    // 4. 建造低多邊形（Low-poly）3D 城市街道場景
    // =========================================================================
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 儲存紅綠燈燈泡材質與其他行人參考
    const trafficLightMeshes = { red: [], yellow: [], green: [] };
    const npcPedestrians = [];

    // 輔助函式：快速建立方塊網格
    function createBox(w, h, d, color, x, y, z, receiveShadow = true, castShadow = true) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.receiveShadow = receiveShadow;
      mesh.castShadow = castShadow;
      return mesh;
    }

    // 建立街道環境
    function buildCityStreet() {
      // 1. 大片草地底層
      const grass = createBox(240, 0.4, 240, 0x7ec850, 0, -0.25, 0, true, false);
      worldGroup.add(grass);

      // 2. 主柏油馬路（寬 14，從 x = -7 到 x = 7，長度 160）
      const road = createBox(14, 0.1, 160, 0x475569, 0, 0, 0, true, false);
      worldGroup.add(road);

      // 3. 左右兩側綠色腳踏車道（寬 2.2，位於馬路外側）
      const leftBikeLane = createBox(2.2, 0.12, 160, 0x10b981, -8.1, 0, 0, true, false);
      const rightBikeLane = createBox(2.2, 0.12, 160, 0x10b981, 8.1, 0, 0, true, false);
      worldGroup.add(leftBikeLane, rightBikeLane);

      // 4. 左右兩側人行道（寬 5，抬高 0.18）
      const leftSidewalk = createBox(5, 0.25, 160, 0xe2e8f0, -11.7, 0.08, 0, true, false);
      const rightSidewalk = createBox(5, 0.25, 160, 0xe2e8f0, 11.7, 0.08, 0, true, false);
      worldGroup.add(leftSidewalk, rightSidewalk);

      // 5. 黃色雙黃線（中央 x = 0）
      const yellowLineL = createBox(0.18, 0.13, 160, 0xfacc15, -0.22, 0, 0, true, false);
      const yellowLineR = createBox(0.18, 0.13, 160, 0xfacc15, 0.22, 0, 0, true, false);
      worldGroup.add(yellowLineL, yellowLineR);

      // 6. 白色車道虛線分線（x = -3.6 與 x = 3.6）
      for (let z = -70; z <= 70; z += 6) {
        if (Math.abs(z) < 6) continue; // 避開斑馬線區域
        worldGroup.add(createBox(0.16, 0.13, 3, 0xffffff, -3.6, 0, z, true, false));
        worldGroup.add(createBox(0.16, 0.13, 3, 0xffffff, 3.6, 0, z, true, false));
      }

      // 7. 斑馬線（位於 z = 0 的路口）
      for (let x = -6.2; x <= 6.2; x += 1.55) {
        worldGroup.add(createBox(0.9, 0.14, 4.5, 0xffffff, x, 0, 0, true, false));
      }
      // 路口停止線（南北向）
      worldGroup.add(createBox(6.4, 0.14, 0.4, 0xffffff, 3.4, 0, 4.2, true, false));
      worldGroup.add(createBox(6.4, 0.14, 0.4, 0xffffff, -3.4, 0, -4.2, true, false));

      // 8. 紅綠燈（設置在斑馬線右側與左側）
      createTrafficLight(9.6, 2.2);
      createTrafficLight(-9.6, -2.2);

      // 9. 路邊彩色商家建築（含遮雨棚與招牌）
      const shopColors = [0xffa94d, 0x74c0fc, 0xff8787, 0x63e6be, 0xd0bfff, 0xffd43b];
      const awningColors = [0xe03131, 0x1971c2, 0x2f9e44, 0xf08c00];
      for (let z = -55; z <= 55; z += 18) {
        // 左側商家
        const lc = shopColors[Math.abs(z) % shopColors.length];
        const buildingL = createBox(8, 8 + (Math.abs(z) % 5), 11, lc, -18.5, (8 + (Math.abs(z) % 5)) / 2, z);
        const awningL = createBox(2.2, 0.35, 9, awningColors[Math.abs(z) % awningColors.length], -13.6, 3.2, z);
        const signL = createBox(0.4, 1.8, 5, 0xffffff, -14.3, 5.2, z);
        worldGroup.add(buildingL, awningL, signL);

        // 右側商家
        const rc = shopColors[(Math.abs(z) + 2) % shopColors.length];
        const buildingR = createBox(8, 9 + (Math.abs(z) % 4), 11, rc, 18.5, (9 + (Math.abs(z) % 4)) / 2, z);
        const awningR = createBox(2.2, 0.35, 9, awningColors[(Math.abs(z) + 1) % awningColors.length], 13.6, 3.2, z);
        const signR = createBox(0.4, 1.8, 5, 0xfef08a, 14.3, 5.2, z);
        worldGroup.add(buildingR, awningR, signR);
      }

      // 10. 路樹（Low-poly 卡通樹）
      for (let z = -60; z <= 60; z += 15) {
        if (Math.abs(z) < 8) continue;
        createTree(-13.2, z + 5);
        createTree(13.2, z + 5);
      }

      // 11. 電線杆與電線
      const poleZList = [-45, -15, 15, 45];
      poleZList.forEach(z => {
        createUtilityPole(-10.2, z);
        createUtilityPole(10.2, z);
      });
      // 連接電線
      for (let i = 0; i < poleZList.length - 1; i++) {
        const z1 = poleZList[i];
        const z2 = poleZList[i + 1];
        const len = z2 - z1;
        worldGroup.add(createBox(0.06, 0.06, len, 0x1e293b, -10.2, 7.2, (z1 + z2) / 2, false, false));
        worldGroup.add(createBox(0.06, 0.06, len, 0x1e293b, 10.2, 7.2, (z1 + z2) / 2, false, false));
      }

      // 12. 路口互動觸發區光圈指示（讓玩家明確知道前往哪裡答題）
      const ringGeo = new THREE.RingGeometry(1.2, 1.6, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
      const triggerRing = new THREE.Mesh(ringGeo, ringMat);
      triggerRing.rotation.x = -Math.PI / 2;
      triggerRing.position.set(0, 0.16, 0);
      triggerRing.name = 'triggerRing';
      worldGroup.add(triggerRing);

      // 13. 其他可愛 NPC 行人（在兩側人行道來回散步）
      createNPC(-11.8, -18, 0xf97316, 1);
      createNPC(11.8, 12, 0x8b5cf6, -1);
      createNPC(-11.2, 24, 0xec4899, -1);
    }

    // 建立紅綠燈柱與三個燈泡
    function createTrafficLight(x, z) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      // 燈柱
      group.add(createBox(0.28, 6.2, 0.28, 0x334155, 0, 3.1, 0));
      // 橫臂
      const dir = x > 0 ? -1 : 1;
      group.add(createBox(2.4, 0.24, 0.24, 0x334155, dir * 1.1, 5.8, 0));
      // 燈箱
      group.add(createBox(0.75, 1.8, 0.55, 0x1e293b, dir * 2.1, 5.5, 0));

      // 建立紅黃綠燈泡
      const redMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x000000 });
      const yellowMat = new THREE.MeshStandardMaterial({ color: 0x78350f, emissive: 0x000000 });
      const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a });

      const bulbGeo = new THREE.SphereGeometry(0.22, 12, 12);
      const rBulb = new THREE.Mesh(bulbGeo, redMat); rBulb.position.set(dir * 2.1, 6.05, 0.25);
      const yBulb = new THREE.Mesh(bulbGeo, yellowMat); yBulb.position.set(dir * 2.1, 5.5, 0.25);
      const gBulb = new THREE.Mesh(bulbGeo, greenMat); gBulb.position.set(dir * 2.1, 4.95, 0.25);

      group.add(rBulb, yBulb, gBulb);
      trafficLightMeshes.red.push(redMat);
      trafficLightMeshes.yellow.push(yellowMat);
      trafficLightMeshes.green.push(greenMat);
      worldGroup.add(group);
    }

    // 建立低多邊形路樹
    function createTree(x, z) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      group.add(createBox(0.55, 2.2, 0.55, 0x8b5a2b, 0, 1.1, 0));
      const leafGeo = new THREE.ConeGeometry(1.7, 3.2, 6);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, flatShading: true });
      const leaf1 = new THREE.Mesh(leafGeo, leafMat);
      leaf1.position.y = 3.2;
      leaf1.castShadow = true;
      const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.5, 6), leafMat);
      leaf2.position.y = 4.6;
      leaf2.castShadow = true;
      group.add(leaf1, leaf2);
      worldGroup.add(group);
    }

    // 建立電線杆
    function createUtilityPole(x, z) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      group.add(createBox(0.32, 7.6, 0.32, 0x64748b, 0, 3.8, 0));
      group.add(createBox(1.8, 0.18, 0.18, 0x475569, 0, 7.1, 0));
      worldGroup.add(group);
    }

    // 建立 NPC 行人
    function createNPC(x, z, color, dir) {
      const npc = new THREE.Group();
      npc.position.set(x, 0.22, z);
      npc.add(createBox(0.6, 0.7, 0.4, color, 0, 0.9, 0)); // 身體
      npc.add(createBox(0.55, 0.55, 0.55, 0xfde68a, 0, 1.55, 0)); // 頭
      npc.add(createBox(0.22, 0.55, 0.25, 0x334155, -0.15, 0.28, 0)); // 左腳
      npc.add(createBox(0.22, 0.55, 0.25, 0x334155, 0.15, 0.28, 0)); // 右腳
      npc.userData = { dir, speed: 1.8 + Math.random() * 1.2 };
      npcPedestrians.push(npc);
      worldGroup.add(npc);
    }

    // 執行建造街道
    buildCityStreet();

    // =========================================================================
    // 5. 玩家 3D 積木/卡通角色與載具（腳踏車、機車、汽車）
    // =========================================================================
    const playerRoot = new THREE.Group();
    scene.add(playerRoot);

    const avatarGroup = new THREE.Group();
    playerRoot.add(avatarGroup);

    const bikeGroup = new THREE.Group();
    const scooterGroup = new THREE.Group();
    const carGroup = new THREE.Group();
    playerRoot.add(bikeGroup, scooterGroup, carGroup);

    // 依照設定即時重建玩家角色外觀
    function rebuildPlayerAvatar() {
      // 清空舊網格
      while (avatarGroup.children.length > 0) {
        avatarGroup.remove(avatarGroup.children[0]);
      }
      const { hair, eye, topStyle, topColor, bottomStyle, bottomColor } = state.appearance;

      // 頭部（膚色）
      const head = createBox(0.78, 0.78, 0.78, 0xfed7aa, 0, 1.95, 0);
      avatarGroup.add(head);

      // 眼睛（可改顏色）
      const eyeL = createBox(0.14, 0.14, 0.08, eye, -0.18, 1.98, 0.4);
      const eyeR = createBox(0.14, 0.14, 0.08, eye, 0.18, 1.98, 0.4);
      avatarGroup.add(eyeL, eyeR);

      // 頭髮（短髮 / 長髮）
      const hairTop = createBox(0.84, 0.26, 0.84, 0x3b2f2f, 0, 2.38, 0);
      avatarGroup.add(hairTop);
      if (hair === 'long') {
        const longBack = createBox(0.84, 0.85, 0.22, 0x3b2f2f, 0, 1.9, -0.35);
        avatarGroup.add(longBack);
      }

      // 上衣（T恤 / 帽T / 條紋衫）
      const torso = createBox(0.82, 0.85, 0.48, topColor, 0, 1.15, 0);
      avatarGroup.add(torso);
      if (topStyle === 'hoodie') {
        // 帽T加後方帽子
        avatarGroup.add(createBox(0.68, 0.35, 0.3, topColor, 0, 1.62, -0.22));
      } else if (topStyle === 'stripe') {
        // 條紋衫加兩條白色橫紋
        avatarGroup.add(createBox(0.84, 0.12, 0.5, 0xffffff, 0, 1.28, 0));
        avatarGroup.add(createBox(0.84, 0.12, 0.5, 0xffffff, 0, 0.98, 0));
      }

      // 手臂
      avatarGroup.add(createBox(0.24, 0.7, 0.24, topColor, -0.54, 1.15, 0));
      avatarGroup.add(createBox(0.24, 0.7, 0.24, topColor, 0.54, 1.15, 0));

      // 下裝（短褲 / 長褲 / 裙子）
      if (bottomStyle === 'skirt') {
        avatarGroup.add(createBox(0.92, 0.42, 0.62, bottomColor, 0, 0.58, 0));
        avatarGroup.add(createBox(0.26, 0.42, 0.26, 0xfed7aa, -0.2, 0.21, 0));
        avatarGroup.add(createBox(0.26, 0.42, 0.26, 0xfed7aa, 0.2, 0.21, 0));
      } else if (bottomStyle === 'shorts') {
        avatarGroup.add(createBox(0.36, 0.35, 0.42, bottomColor, -0.21, 0.56, 0));
        avatarGroup.add(createBox(0.36, 0.35, 0.42, bottomColor, 0.21, 0.56, 0));
        avatarGroup.add(createBox(0.26, 0.4, 0.26, 0xfed7aa, -0.21, 0.2, 0));
        avatarGroup.add(createBox(0.26, 0.4, 0.26, 0xfed7aa, 0.21, 0.2, 0));
      } else {
        // 長褲
        avatarGroup.add(createBox(0.35, 0.75, 0.4, bottomColor, -0.21, 0.38, 0));
        avatarGroup.add(createBox(0.35, 0.75, 0.4, bottomColor, 0.21, 0.38, 0));
      }
    }

    // 建立 3D 腳踏車
    function buildBicycle() {
      const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      const wFront = new THREE.Mesh(wheelGeo, wheelMat); wFront.position.set(0, 0.45, 0.85);
      const wBack = new THREE.Mesh(wheelGeo, wheelMat); wBack.position.set(0, 0.45, -0.85);
      bikeGroup.add(wFront, wBack);
      bikeGroup.add(createBox(0.14, 0.14, 1.7, 0x0ea5e9, 0, 0.62, 0)); // 車架
      bikeGroup.add(createBox(0.14, 0.85, 0.14, 0x0ea5e9, 0, 0.9, 0.75)); // 龍頭柱
      bikeGroup.add(createBox(0.95, 0.1, 0.1, 0x334155, 0, 1.3, 0.75)); // 把手
      bikeGroup.visible = false;
    }

    // 建立 3D 機車
    function buildScooter() {
      const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      const wf = new THREE.Mesh(wheelGeo, wheelMat); wf.position.set(0, 0.38, 0.85);
      const wb = new THREE.Mesh(wheelGeo, wheelMat); wb.position.set(0, 0.38, -0.85);
      scooterGroup.add(wf, wb);
      scooterGroup.add(createBox(0.7, 0.5, 1.75, 0xf59e0b, 0, 0.62, 0)); // 車身
      scooterGroup.add(createBox(0.65, 0.85, 0.35, 0xf59e0b, 0, 1.05, 0.75)); // 前斜板
      scooterGroup.add(createBox(1.05, 0.12, 0.14, 0x334155, 0, 1.5, 0.72)); // 把手
      scooterGroup.visible = false;
    }

    // 建立 3D 汽車
    function buildCar() {
      carGroup.add(createBox(2.2, 0.95, 4.2, 0xef4444, 0, 0.75, 0)); // 底盤車身
      carGroup.add(createBox(1.9, 0.75, 2.2, 0xfca5a5, 0, 1.55, -0.2)); // 車頂車廂
      carGroup.add(createBox(1.85, 0.55, 0.1, 0xbae6fd, 0, 1.5, 0.92)); // 擋風玻璃
      // 四個輪子
      const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      [[-1.12, 1.25], [1.12, 1.25], [-1.12, -1.25], [1.12, -1.25]].forEach(([x, z]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(x, 0.42, z);
        carGroup.add(w);
      });
      carGroup.visible = false;
    }

    // 初始化角色與載具
    rebuildPlayerAvatar();
    buildBicycle();
    buildScooter();
    buildCar();

    // =========================================================================
    // 6. 介面切換與事件綁定
    // =========================================================================
    const screens = {
      title: document.getElementById('screen-title'),
      setup: document.getElementById('screen-setup'),
      levels: document.getElementById('screen-levels'),
      quiz: document.getElementById('screen-quiz'),
      ending: document.getElementById('screen-ending'),
      goodbye: document.getElementById('screen-goodbye')
    };

    function showScreen(name) {
      state.screen = name;
      Object.values(screens).forEach(el => el.classList.add('hidden'));
      if (screens[name]) screens[name].classList.remove('hidden');

      const showHud = (name === 'levels' || name === 'playing');
      document.getElementById('player-hud').classList.toggle('hidden', !showHud);
      document.getElementById('play-status-hud').classList.toggle('hidden', name !== 'playing');
      document.getElementById('mobile-dpad').classList.toggle('hidden', name !== 'playing');
      document.getElementById('warning-banner').classList.add('hidden');
      document.getElementById('free-roam-bar').classList.add('hidden');
      updateHUD();
    }

    function updateHUD() {
      document.getElementById('hud-name').textContent = state.playerName || '小安';
      const hairText = state.appearance.hair === 'short' ? '短髮' : '長髮';
      const topMap = { tshirt: 'T恤', hoodie: '帽T', stripe: '條紋衫' };
      const botMap = { shorts: '短褲', pants: '長褲', skirt: '裙子' };
      document.getElementById('hud-summary').textContent =
        `${hairText}・${topMap[state.appearance.topStyle]}・${botMap[state.appearance.bottomStyle]}`;

      const doneCount = Object.values(state.progress).filter(p => p.done).length;
      document.getElementById('hud-progress').textContent = `完成進度：${doneCount} / 4 關`;

      const badge = document.getElementById('hud-mode-badge');
      if (state.screen === 'playing' && state.currentLevel) {
        badge.classList.remove('hidden');
        badge.textContent = state.isWalkingBike ? '牽車中' : LEVEL_DATA[state.currentLevel].modeName;
      } else {
        badge.classList.add('hidden');
      }

      // 更新關卡卡片完成狀態
      document.querySelectorAll('.level-card').forEach(card => {
        const lvl = Number(card.dataset.level);
        const info = state.progress[lvl];
        card.querySelector('.level-badge').classList.toggle('hidden', !info.done);
        card.querySelector('.level-score').textContent = info.done
          ? `已通關・答對 ${info.correct}/${info.total} 題`
          : '尚未挑戰';
      });
    }

    // 開始遊戲 -> 前往角色設定
    document.getElementById('btn-start-game').addEventListener('click', () => {
      if (!state.startTime) state.startTime = Date.now();
      // 將玩家移至開闊處供右側預覽
      playerRoot.position.set(1.5, 0.05, 16);
      playerRoot.rotation.set(0, 0.4, 0);
      bikeGroup.visible = false; scooterGroup.visible = false; carGroup.visible = false; avatarGroup.visible = true;
      showScreen('setup');
    });

    // 角色名字輸入即時更新
    document.getElementById('input-player-name').addEventListener('input', (e) => {
      state.playerName = e.target.value.trim() || '小安';
    });

    // 穿搭按鈕切換輔助函式
    function bindStyleButtons(selector, attr, key, isColor = false) {
      document.querySelectorAll(selector).forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll(selector).forEach(b => {
            if (isColor) {
              b.classList.remove('ring-2', 'ring-offset-2', 'ring-sky-500');
            } else {
              b.classList.remove('border-sky-500', 'bg-sky-500', 'text-white');
              b.classList.add('border-slate-300', 'bg-white', 'text-slate-700');
            }
          });
          if (isColor) {
            btn.classList.add('ring-2', 'ring-offset-2', 'ring-sky-500');
          } else {
            btn.classList.add('border-sky-500', 'bg-sky-500', 'text-white');
            btn.classList.remove('border-slate-300', 'bg-white', 'text-slate-700');
          }
          state.appearance[key] = btn.getAttribute(attr);
          rebuildPlayerAvatar();
        });
      });
    }

    bindStyleButtons('.opt-hair', 'data-hair', 'hair');
    bindStyleButtons('.opt-eye', 'data-eye', 'eye', true);
    bindStyleButtons('.opt-top-style', 'data-top-style', 'topStyle');
    bindStyleButtons('.opt-top-color', 'data-top-color', 'topColor', true);
    bindStyleButtons('.opt-bottom-style', 'data-bottom-style', 'bottomStyle');
    bindStyleButtons('.opt-bottom-color', 'data-bottom-color', 'bottomColor', true);

    // 前往關卡選擇畫面
    document.getElementById('btn-to-levels').addEventListener('click', () => {
      showScreen('levels');
    });

    // 點擊關卡卡片開始遊玩
    document.querySelectorAll('.level-card').forEach(card => {
      card.addEventListener('click', () => {
        startLevel(Number(card.dataset.level));
      });
    });

    // =========================================================================
    // 7. 關卡啟動與重置
    // =========================================================================
    function startLevel(lvl) {
      state.currentLevel = lvl;
      state.quizActive = false;
      state.quizCompletedInLevel = false;
      state.isWalkingBike = false;
      state.wrongWayTimer = 0;

      // 依關卡設定起始位置與載具外觀
      resetPlayerPositionForLevel(lvl);

      document.getElementById('level-title-hud').textContent = `關卡 ${lvl}：${LEVEL_DATA[lvl].name}`;
      const hints = {
        1: '走人行道與斑馬線，前往路口觸發題目！',
        2: '沿綠色腳踏車道前進，過斑馬線會自動下車牽車。',
        3: '靠右側車道行駛（不可逆向），前往紅綠燈路口！',
        4: '靠右側車道駕駛（不可逆向），前往紅綠燈路口！'
      };
      document.getElementById('level-hint-hud').textContent = hints[lvl];
      showScreen('playing');
    }

    function resetPlayerPositionForLevel(lvl) {
      avatarGroup.position.set(0, 0, 0);
      bikeGroup.position.set(0, 0, 0);
      bikeGroup.visible = false;
      scooterGroup.visible = false;
      carGroup.visible = false;
      avatarGroup.visible = true;

      if (lvl === 1) {
        // 行人：右側人行道起點
        playerRoot.position.set(11.6, 0.22, 18);
        playerRoot.rotation.set(0, Math.PI, 0);
      } else if (lvl === 2) {
        // 腳踏車：右側綠色腳踏車道起點
        playerRoot.position.set(8.1, 0.08, 18);
        playerRoot.rotation.set(0, Math.PI, 0);
        bikeGroup.visible = true;
      } else if (lvl === 3) {
        // 機車：右側馬路車道起點（朝北 -Z 行駛）
        playerRoot.position.set(3.6, 0.08, 22);
        playerRoot.rotation.set(0, Math.PI, 0);
        scooterGroup.visible = true;
      } else if (lvl === 4) {
        // 汽車：右側馬路車道起點（朝北 -Z 行駛）
        playerRoot.position.set(3.6, 0.08, 24);
        playerRoot.rotation.set(0, Math.PI, 0);
        avatarGroup.visible = false;
        carGroup.visible = true;
      }
      state.wrongWayTimer = 0;
      document.getElementById('warning-banner').classList.add('hidden');
    }

    // =========================================================================
    // 8. 題目系統（8 題隨機抽 5 題）
    // =========================================================================
    function openQuizForLevel() {
      state.quizActive = true;
      // 停止移動輸入
      state.keys = { up: false, down: false, left: false, right: false };

      const data = LEVEL_DATA[state.currentLevel];
      // 洗牌隨機抽取 5 題
      const shuffled = [...data.questions].sort(() => Math.random() - 0.5);
      state.currentQuestions = shuffled.slice(0, 5);
      state.currentQuestionIdx = 0;
      state.currentLevelCorrect = 0;

      document.getElementById('quiz-level-label').textContent = `關卡 ${state.currentLevel}：${data.name}`;
      document.getElementById('quiz-asker-avatar').textContent = data.asker.avatar;
      document.getElementById('quiz-asker-name').textContent = data.asker.name;
      document.getElementById('quiz-hinter-avatar').textContent = data.hinter.avatar;
      document.getElementById('quiz-hinter-name').textContent = data.hinter.name;

      renderCurrentQuestion();
      screens.quiz.classList.remove('hidden');
    }

    function renderCurrentQuestion() {
      const qObj = state.currentQuestions[state.currentQuestionIdx];
      document.getElementById('quiz-progress-label').textContent = `第 ${state.currentQuestionIdx + 1} / 5 題`;
      document.getElementById('quiz-question-text').textContent = qObj.q;

      // 重置提示與回饋區
      const hintTextEl = document.getElementById('quiz-hint-text');
      hintTextEl.textContent = qObj.hint;
      hintTextEl.classList.add('hidden');
      document.getElementById('btn-show-hint').classList.remove('hidden');
      document.getElementById('quiz-feedback').classList.add('hidden');
      document.getElementById('btn-next-question').classList.add('hidden');

      const optsContainer = document.getElementById('quiz-options');
      optsContainer.innerHTML = '';
      qObj.opts.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-cartoon w-full text-left bg-white hover:bg-sky-50 border-2 border-slate-300 text-slate-800 font-bold py-3 px-4 rounded-2xl cursor-pointer transition-colors';
        btn.textContent = `${['A', 'B', 'C'][idx]}. ${optText}`;
        btn.addEventListener('click', () => handleAnswer(idx, btn));
        optsContainer.appendChild(btn);
      });
    }

    document.getElementById('btn-show-hint').addEventListener('click', () => {
      document.getElementById('quiz-hint-text').classList.remove('hidden');
      document.getElementById('btn-show-hint').classList.add('hidden');
    });

    function handleAnswer(selectedIdx, clickedBtn) {
      const qObj = state.currentQuestions[state.currentQuestionIdx];
      const allBtns = document.querySelectorAll('#quiz-options button');
      allBtns.forEach(b => b.disabled = true);

      const feedback = document.getElementById('quiz-feedback');
      feedback.classList.remove('hidden');

      if (selectedIdx === qObj.ans) {
        state.currentLevelCorrect++;
        clickedBtn.classList.replace('border-slate-300', 'border-emerald-500');
        clickedBtn.classList.add('bg-emerald-100', 'text-emerald-900');
        feedback.className = 'rounded-2xl p-3 font-black text-sm text-center bg-emerald-100 text-emerald-700 border-2 border-emerald-300';
        feedback.textContent = '⭕ 答對了！觀念非常正確喔！';
      } else {
        clickedBtn.classList.replace('border-slate-300', 'border-rose-500');
        clickedBtn.classList.add('bg-rose-100', 'text-rose-900');
        allBtns[qObj.ans].classList.replace('border-slate-300', 'border-emerald-500');
        allBtns[qObj.ans].classList.add('bg-emerald-100');
        feedback.className = 'rounded-2xl p-3 font-black text-sm text-center bg-rose-100 text-rose-700 border-2 border-rose-300';
        feedback.textContent = `❌ 答錯了！正確答案是「${qObj.opts[qObj.ans]}」`;
      }

      const nextBtn = document.getElementById('btn-next-question');
      nextBtn.textContent = (state.currentQuestionIdx < 4) ? '下一題 ➜' : '完成本關答題 🎉';
      nextBtn.classList.remove('hidden');
    }

    document.getElementById('btn-next-question').addEventListener('click', () => {
      if (state.currentQuestionIdx < 4) {
        state.currentQuestionIdx++;
        renderCurrentQuestion();
      } else {
        // 本關 5 題完成，解除鎖定開放自由參觀
        screens.quiz.classList.add('hidden');
        state.quizActive = false;
        state.quizCompletedInLevel = true;
        state.progress[state.currentLevel] = {
          done: true,
          correct: state.currentLevelCorrect,
          total: 5
        };
        document.getElementById('free-roam-bar').classList.remove('hidden');
        updateHUD();
      }
    });

    // 點擊「結束參觀」返回關卡選擇或觸發結束畫面
    document.getElementById('btn-finish-visit').addEventListener('click', () => {
      const allDone = Object.values(state.progress).every(p => p.done);
      if (allDone) {
        showEndingScreen();
      } else {
        showScreen('levels');
      }
    });

    // =========================================================================
    // 9. 結束畫面與再次遊玩
    // =========================================================================
    function showEndingScreen() {
      const elapsedSec = Math.floor((Date.now() - state.startTime) / 1000);
      const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const secs = String(elapsedSec % 60).padStart(2, '0');
      document.getElementById('end-time').textContent = `${mins}:${secs}`;

      const totalCorrect = Object.values(state.progress).reduce((sum, p) => sum + p.correct, 0);
      const accuracy = Math.round((totalCorrect / 20) * 100);
      document.getElementById('end-accuracy').textContent = `${accuracy}%`;

      document.getElementById('end-encourage').textContent =
        ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
      document.getElementById('end-slogan').textContent =
        SLOGANS[Math.floor(Math.random() * SLOGANS.length)];

      showScreen('ending');
    }

    document.getElementById('btn-replay').addEventListener('click', () => {
      state.progress = {
        1: { done: false, correct: 0, total: 5 },
        2: { done: false, correct: 0, total: 5 },
        3: { done: false, correct: 0, total: 5 },
        4: { done: false, correct: 0, total: 5 }
      };
      state.startTime = null;
      showScreen('title');
    });

    document.getElementById('btn-quit').addEventListener('click', () => {
      showScreen('goodbye');
    });

    document.getElementById('btn-back-to-title').addEventListener('click', () => {
      showScreen('title');
    });

    // =========================================================================
    // 10. 鍵盤與虛擬方向鍵控制
    // =========================================================================
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'w', 'W'].includes(e.key)) state.keys.up = true;
      if (['ArrowDown', 's', 'S'].includes(e.key)) state.keys.down = true;
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) state.keys.left = true;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) state.keys.right = true;
    });
    window.addEventListener('keyup', (e) => {
      if (['ArrowUp', 'w', 'W'].includes(e.key)) state.keys.up = false;
      if (['ArrowDown', 's', 'S'].includes(e.key)) state.keys.down = false;
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) state.keys.left = false;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) state.keys.right = false;
    });

    // 虛擬方向鍵綁定觸控與滑鼠事件
    document.querySelectorAll('.dpad-btn').forEach(btn => {
      const dir = btn.dataset.dir;
      const setDir = (val) => { state.keys[dir] = val; };
      btn.addEventListener('mousedown', () => setDir(true));
      btn.addEventListener('mouseup', () => setDir(false));
      btn.addEventListener('mouseleave', () => setDir(false));
      btn.addEventListener('touchstart', (e) => { e.preventDefault(); setDir(true); });
      btn.addEventListener('touchend', (e) => { e.preventDefault(); setDir(false); });
    });

    // =========================================================================
    // 11. 主動畫迴圈（紅綠燈切換、移動限制、下車牽車、逆向 5 秒倒數）
    // =========================================================================
    let lastTime = performance.now();
    let titleAngle = 0;

    function updateTrafficLight(dt) {
      state.trafficLightTimer += dt;
      if (state.trafficLightPhase === 'green' && state.trafficLightTimer > 7) {
        state.trafficLightPhase = 'yellow'; state.trafficLightTimer = 0;
      } else if (state.trafficLightPhase === 'yellow' && state.trafficLightTimer > 2) {
        state.trafficLightPhase = 'red'; state.trafficLightTimer = 0;
      } else if (state.trafficLightPhase === 'red' && state.trafficLightTimer > 6) {
        state.trafficLightPhase = 'green'; state.trafficLightTimer = 0;
      }

      const isR = state.trafficLightPhase === 'red';
      const isY = state.trafficLightPhase === 'yellow';
      const isG = state.trafficLightPhase === 'green';

      trafficLightMeshes.red.forEach(m => m.emissive.setHex(isR ? 0xef4444 : 0x000000));
      trafficLightMeshes.yellow.forEach(m => m.emissive.setHex(isY ? 0xf59e0b : 0x000000));
      trafficLightMeshes.green.forEach(m => m.emissive.setHex(isG ? 0x22c55e : 0x000000));

      // 同步右上角 UI 紅綠燈
      document.getElementById('ui-light-red').className = isR ? 'w-4 h-4 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]' : 'w-4 h-4 rounded-full bg-red-900';
      document.getElementById('ui-light-yellow').className = isY ? 'w-4 h-4 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]' : 'w-4 h-4 rounded-full bg-amber-900';
      document.getElementById('ui-light-green').className = isG ? 'w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'w-4 h-4 rounded-full bg-emerald-900';
    }

    function animate() {
      requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // 更新紅綠燈與 NPC 行人散步
      updateTrafficLight(dt);
      npcPedestrians.forEach(npc => {
        npc.position.z += npc.userData.dir * npc.userData.speed * dt;
        if (npc.position.z > 35) npc.userData.dir = -1;
        if (npc.position.z < -35) npc.userData.dir = 1;
      });

      // 路口光圈旋轉
      const ring = worldGroup.getObjectByName('triggerRing');
      if (ring) {
        ring.scale.setScalar(1 + Math.sin(now * 0.005) * 0.12);
      }

      // 依不同畫面控制攝影機
      if (state.screen === 'title' || state.screen === 'levels' || state.screen === 'ending' || state.screen === 'goodbye') {
        titleAngle += dt * 0.18;
        camera.position.set(Math.sin(titleAngle) * 28, 16, Math.cos(titleAngle) * 28);
        camera.lookAt(0, 2, 0);
      } else if (state.screen === 'setup') {
        // 角色設定畫面：平滑對準右側預覽 3D 角色
        playerRoot.rotation.y += dt * 0.6;
        camera.position.lerp(new THREE.Vector3(0.4, 2.5, 21.8), 0.1);
        camera.lookAt(0.4, 1.3, 16);
      } else if (state.screen === 'playing') {
        updatePlayerMovement(dt);
        // 第三人稱平滑跟隨攝影機
        const targetCamPos = new THREE.Vector3(
          playerRoot.position.x,
          playerRoot.position.y + (state.currentLevel === 4 ? 7.5 : 6),
          playerRoot.position.z + (state.currentLevel === 4 ? 13 : 10)
        );
        camera.position.lerp(targetCamPos, 0.12);
        camera.lookAt(playerRoot.position.x, playerRoot.position.y + 1.2, playerRoot.position.z - 2);
      }

      renderer.render(scene, camera);
    }

    // 處理玩家移動、邊界限制、腳踏車牽車與逆向警告
    function updatePlayerMovement(dt) {
      if (state.quizActive) return;

      const speedMap = { 1: 5.5, 2: state.isWalkingBike ? 4.2 : 8.0, 3: 11.0, 4: 13.0 };
      const speed = speedMap[state.currentLevel] || 6;
      let dx = 0, dz = 0;
      if (state.keys.up) dz -= 1;
      if (state.keys.down) dz += 1;
      if (state.keys.left) dx -= 1;
      if (state.keys.right) dx += 1;

      if (dx !== 0 || dz !== 0) {
        const len = Math.hypot(dx, dz);
        dx /= len; dz /= len;
        playerRoot.position.x += dx * speed * dt;
        playerRoot.position.z += dz * speed * dt;
        playerRoot.rotation.y = Math.atan2(dx, dz);
      }

      // 依關卡限制活動範圍
      const z = playerRoot.position.z;
      const inCrosswalk = Math.abs(z) <= 2.6;

      if (state.currentLevel === 1) {
        // 關卡 1 行人：限制在人行道與斑馬線
        playerRoot.position.z = THREE.MathUtils.clamp(z, -45, 45);
        if (!inCrosswalk) {
          if (playerRoot.position.x >= 0) {
            playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, 9.6, 13.6);
          } else {
            playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, -13.6, -9.6);
          }
        } else {
          playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, -13.6, 13.6);
        }
      } else if (state.currentLevel === 2) {
        // 關卡 2 腳踏車：限制在腳踏車道與斑馬線
        playerRoot.position.z = THREE.MathUtils.clamp(z, -45, 45);
        if (!inCrosswalk) {
          if (playerRoot.position.x >= 0) {
            playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, 7.2, 9.0);
          } else {
            playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, -9.0, -7.2);
          }
        } else {
          playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, -9.0, 9.0);
        }
        // 進入斑馬線自動切換「下車牽車」模式
        const shouldWalk = inCrosswalk && Math.abs(playerRoot.position.x) < 6.8;
        if (shouldWalk !== state.isWalkingBike) {
          state.isWalkingBike = shouldWalk;
          if (shouldWalk) {
            avatarGroup.position.set(-0.65, 0, 0);
            bikeGroup.position.set(0.45, 0, 0);
            document.getElementById('toast-banner').classList.remove('hidden');
            setTimeout(() => document.getElementById('toast-banner').classList.add('hidden'), 2600);
          } else {
            avatarGroup.position.set(0, 0, 0);
            bikeGroup.position.set(0, 0, 0);
          }
          updateHUD();
        }
      } else if (state.currentLevel === 3 || state.currentLevel === 4) {
        // 關卡 3 機車 / 關卡 4 汽車：限制在馬路內，並偵測逆向行駛
        playerRoot.position.z = THREE.MathUtils.clamp(z, -48, 48);
        playerRoot.position.x = THREE.MathUtils.clamp(playerRoot.position.x, -5.8, 5.8);

        // 右側車道 (x > 0) 應朝 -Z 行駛，左側車道 (x < 0) 應朝 +Z 行駛
        const isWrongSideRight = (playerRoot.position.x > 0.5 && dz > 0.1) || (playerRoot.position.x < -0.5 && dz < -0.1);
        const warningEl = document.getElementById('warning-banner');
        if (isWrongSideRight) {
          state.wrongWayTimer += dt;
          warningEl.classList.remove('hidden');
          const remain = Math.max(0, Math.ceil(5 - state.wrongWayTimer));
          document.getElementById('wrong-way-countdown').textContent = remain;
          if (state.wrongWayTimer >= 5) {
            resetPlayerPositionForLevel(state.currentLevel);
          }
        } else {
          state.wrongWayTimer = Math.max(0, state.wrongWayTimer - dt * 1.5);
          if (state.wrongWayTimer < 0.2) warningEl.classList.add('hidden');
        }
      }

      // 抵達斑馬線路口時自動跳出題目
      if (!state.quizCompletedInLevel && Math.abs(playerRoot.position.z) < 2.8) {
        openQuizForLevel();
      }
    }

    // 視窗大小改變時自動調整畫布
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // 啟動動畫迴圈
    window.onload = () => {
      animate();
    };
  </script>
</body>
</html>