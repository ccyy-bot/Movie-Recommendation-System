(function() {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var accent3 = style.getPropertyValue('--accent3').trim();
  var green = style.getPropertyValue('--green').trim();
  var yellow = style.getPropertyValue('--yellow').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();
  var bg2 = style.getPropertyValue('--bg2').trim();

  var chartColors = [accent, accent2, green, yellow, accent3, muted + '99', accent + '99', accent2 + '99'];

  // --- Chart 1: Code Distribution Pie ---
  var pieDom = document.getElementById('chart-pie');
  if (pieDom) {
    var pieChart = echarts.init(pieDom, null, { renderer: 'svg' });
    pieChart.setOption({
      animation: false,
      tooltip: {
        trigger: 'item',
        appendToBody: true,
        formatter: '{b}: {c} 行 ({d}%)',
        backgroundColor: bg2,
        borderColor: rule,
        textStyle: { color: ink }
      },
      legend: {
        orient: 'vertical',
        right: 0,
        top: 'center',
        textStyle: { color: muted, fontSize: 12 },
        itemWidth: 10,
        itemHeight: 10
      },
      color: chartColors,
      series: [{
        type: 'pie',
        radius: ['48%', '78%'],
        center: ['38%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderColor: 'var(--bg)',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}\n{d}%',
          color: ink,
          fontSize: 11
        },
        emphasis: {
          label: { fontSize: 14, fontWeight: 'bold' }
        },
        data: [
          { value: 2316, name: '页面层 (pages/)' },
          { value: 1861, name: 'UI 组件 (components/)' },
          { value: 1086, name: '状态管理 (contexts/)' },
          { value: 1120, name: '业务服务 (services/)' },
          { value: 505, name: 'Mock 数据 (data/)' },
          { value: 130, name: '类型定义 (types/)' },
          { value: 50, name: 'Hooks (hooks/)' },
          { value: 700, name: '后端服务 (server/)' },
          { value: 51, name: '入口/配置' }
        ]
      }]
    });
    window.addEventListener('resize', function() { pieChart.resize(); });
  }

  // --- Chart 2: Code by Module Bar ---
  var barDom = document.getElementById('chart-bar');
  if (barDom) {
    var barChart = echarts.init(barDom, null, { renderer: 'svg' });
    barChart.setOption({
      animation: false,
      tooltip: {
        trigger: 'axis',
        appendToBody: true,
        axisPointer: { type: 'shadow' },
        formatter: function(params) {
          return params[0].name + '<br/>代码行数：' + params[0].value + ' 行';
        },
        backgroundColor: bg2,
        borderColor: rule,
        textStyle: { color: ink }
      },
      grid: { left: '3%', right: '8%', bottom: '3%', top: '8%', containLabel: true },
      xAxis: {
        type: 'category',
        data: ['页面层', 'UI组件', '服务层', '状态管理', '后端', '数据', '类型', 'Hooks', '入口'],
        axisLabel: { color: muted, fontSize: 11 },
        axisLine: { lineStyle: { color: rule } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        name: '代码行数',
        nameTextStyle: { color: muted, fontSize: 11 },
        axisLabel: { color: muted, fontSize: 11 },
        splitLine: { lineStyle: { color: rule } }
      },
      color: [accent],
      series: [{
        type: 'bar',
        barWidth: '55%',
        emphasis: { itemStyle: { color: accent2 } },
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: accent2 },
            { offset: 1, color: accent }
          ])
        },
        data: [
          { value: 2316, name: '页面层' },
          { value: 1861, name: 'UI组件' },
          { value: 1120, name: '服务层' },
          { value: 1086, name: '状态管理' },
          { value: 700, name: '后端' },
          { value: 505, name: '数据' },
          { value: 130, name: '类型' },
          { value: 50, name: 'Hooks' },
          { value: 51, name: '入口' }
        ]
      }]
    });
    window.addEventListener('resize', function() { barChart.resize(); });
  }
})();