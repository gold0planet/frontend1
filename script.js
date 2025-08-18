// 常量定义
const API_BASE_URL = 'http://localhost:8080/flights';

// 查询类型枚举
const QueryType = {
    ALL: 'page',
    BIRTH_RANGE: 'birth-range',
    MILEAGE_RANGE: 'miles-range',
    TIME_RANGE: 'hours-range'
};

// 状态管理
const AppState = {
    currentPage: 1,
    pageSize: 20,
    totalPages: 0,
    totalRecords: 0,
    currentData: [],
    searchParams: {},
    rangeCounts: [],
    currentQueryType: QueryType.ALL, // 首页默认 page
    isLoading: false,
    hasError: false
};

// 图表实例
let barChart = null;
let pieChart = null;

// 安全渲染函数
function safeRender(value, defaultValue = '-') {
    return value !== null && value !== undefined ? value : defaultValue;
}

// 格式化用户ID
function formatUserId(id) {
    return id.toString().padStart(6, '0');
}

// 性别转换
function convertGender(genderCode) {
    return genderCode === 1 ? '男' : '女';
}

// 渲染数据列表
function renderDataList(data) {
    const dataListElement = document.getElementById('dataList');
    if (!dataListElement) return;

    if (!Array.isArray(data) || data.length === 0) {
        dataListElement.innerHTML = `<div class="no-data-container">
                <div class="no-data-icon">
                    <i class="layui-icon layui-icon-empty" style="font-size: 48px;"></i>
                </div>
                <div class="no-data-text">暂无符合条件的数据</div>
            </div>`;
        return;
    }

    dataListElement.innerHTML = data.map(flight => `
        <div class="data-item">
            <div class="data-grid">
                <div class="data-column">
                    <span class="data-label">用户ID</span>
                    <span class="data-value">${formatUserId(flight.id)}</span>
                </div>
                <div class="data-column">
                    <span class="data-label">性别</span>
                    <span class="data-value">${convertGender(flight.sex)}</span>
                </div>
                <div class="data-column">
                    <span class="data-label">出生年份</span>
                    <span class="data-value">${safeRender(flight.birth)}</span>
                </div>
                <div class="data-column">
                    <span class="data-label">飞行里程</span>
                    <span class="data-value">${safeRender(flight.miles, 0)} 公里</span>
                </div>
                <div class="data-column">
                    <span class="data-label">飞行时间</span>
                    <span class="data-value">${safeRender(flight.hours, 0)} 小时</span>
                </div>
            </div>
        </div>
    `).join('');
}

// 初始化图表
function initializeCharts() {
    const barChartDom = document.getElementById('barChart');
    const pieChartDom = document.getElementById('pieChart');
    const chartCardDom = document.querySelector('.chart-card');

    if (!barChartDom || !pieChartDom || !chartCardDom) return;

    barChart = echarts.init(barChartDom);
    pieChart = echarts.init(pieChartDom);

    chartCardDom.style.display = 'none';
}

// 动态更新图表（根据区间分类）
function updateChartsByRanges(data, ranges, title) {
    const chartCardDom = document.querySelector('.chart-card');
    if (!chartCardDom) return;

    if (!data || data.size === 0 || !ranges) {
        chartCardDom.style.display = 'none';
        return;
    }

    // 初始化区间统计
    const rangeStats = {};
    ranges.forEach(r => {
        const label = `${r.start}-${r.end}`;
        rangeStats[label] = r.count;
    });

    // 显示图表区
    chartCardDom.style.display = 'block';

    // 柱状图
    const barOption = {
        title: { text: `${title}区间分布` },
        xAxis: { type: 'category', data: Object.keys(rangeStats) },
        yAxis: { type: 'value' },
        series: [{
            type: 'bar',
            data: Object.values(rangeStats),
            itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#83bff6' },
                    { offset: 0.5, color: '#188df0' },
                    { offset: 1, color: '#188df0' }
                ])
            },
            // 添加数据标签配置
            label: {
                show: true,
                position: 'top', // 标签显示在柱子顶部
                formatter: '{c}', // 显示数值
                textStyle: {
                    color: '#333', // 标签颜色
                    fontSize: 12 // 标签大小
                }
            }
        }]
    };

    // 饼图
    const pieOption = {
        title: { text: `${title}区间占比` },
        tooltip: {
            trigger: 'item',
            formatter: '{b}<br/>{c} ({d}%)' // 显示名称、数量和百分比
        },
        series: [{
            type: 'pie',
            radius: '50%',
            data: Object.entries(rangeStats).map(([name, value]) => ({ name, value })),
            label: {
                show: true,
                formatter: '{b}', // 显示名称
                textStyle: {
                    fontSize: 12
                }
            },
            labelLine: {
                show: true,
                length: 15,
                length2: 15
            }
        }]
    };

    barChart.setOption(barOption);
    pieChart.setOption(pieOption);
}

// 获取飞行数据
async function fetchFlightData(page = 1, searchParams = {}) {
    try {
        AppState.isLoading = true;
        let apiEndpoint = AppState.currentQueryType;

        // 如果没有查询条件，强制用 page
        const hasRanges = searchParams.ranges && searchParams.ranges.length > 0;
        if (!hasRanges) {
            apiEndpoint = QueryType.ALL;
            document.querySelector('.chart-card').style.display = 'none';
        }

        let result;
        if (hasRanges) {
            // 多区间查询用 POST
            const response = await fetch(`${API_BASE_URL}/${apiEndpoint}?page=${page}&size=${AppState.pageSize}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(searchParams.ranges)
            });
            result = await response.json();
        } else {
            // 普通分页 GET
            const url = new URL(`${API_BASE_URL}/${apiEndpoint}`);
            url.searchParams.append('page', page);
            url.searchParams.append('size', AppState.pageSize);
            const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
            result = await response.json();
        }

        AppState.currentData = result.data.records || [];
        AppState.totalRecords = result.data.total || 0;
        AppState.totalPages = result.data.pages || 0;
        AppState.currentPage = result.data.current || page;
        AppState.rangeCounts = result.data.rangeCounts || [];
        renderDataList(AppState.currentData);

        if (AppState.rangeCounts.length > 0) {
            if (AppState.currentQueryType === QueryType.BIRTH_RANGE) {
                updateChartsByRanges(AppState.currentData, AppState.rangeCounts, "出生年份");
            } else if (AppState.currentQueryType === QueryType.MILEAGE_RANGE) {
                updateChartsByRanges(AppState.currentData, AppState.rangeCounts, "飞行里程");
            } else if (AppState.currentQueryType === QueryType.TIME_RANGE) {
                updateChartsByRanges(AppState.currentData, AppState.rangeCounts, "飞行时间");
            }
        } else {
            document.querySelector('.chart-card').style.display = 'none';
        }

        renderPagination();
        AppState.isLoading = false;
    } catch (error) {
        console.error('获取数据失败:', error);
        layui.layer.msg('数据加载失败，请检查网络连接', { icon: 2 });
        AppState.isLoading = false;
    }
}

// 渲染分页
function renderPagination() {
    layui.laypage.render({
        elem: 'pagination',
        count: AppState.totalRecords,
        limit: AppState.pageSize,
        curr: AppState.currentPage,
        layout: ['count', 'prev', 'page', 'next', 'skip'],
        jump: function (obj, first) {
            if (!first) {
                fetchFlightData(obj.curr, AppState.searchParams);
            }
        }
    });
}

// 页面加载事件
document.addEventListener('DOMContentLoaded', () => {
    if (typeof layui === 'undefined') return;

    layui.use(['layer', 'form', 'laypage'], function () {
        const layer = layui.layer;

        initializeCharts();
        fetchFlightData(); // 首页加载 page

        // 确保 .chart-card 默认被隐藏
        const chartCardDom = document.querySelector('.chart-card');
        if (chartCardDom) {
            chartCardDom.style.display = 'none';
        }

        // 左侧导航
        const queryNav = document.querySelector('.layui-nav-tree');
        if (queryNav) {
            queryNav.addEventListener('click', (event) => {
                const target = event.target.closest('a');
                if (!target) return;
                const queryType = target.getAttribute('lay-id');
                document.querySelector('.layui-nav-itemed').classList.remove('layui-nav-itemed');
                target.classList.add('layui-nav-itemed');
                switch (queryType) {
                    case 'birthYearQuery':
                        AppState.currentQueryType = QueryType.BIRTH_RANGE;
                        break;
                    case 'mileageQuery':
                        AppState.currentQueryType = QueryType.MILEAGE_RANGE;
                        break;
                    case 'flightTimeQuery':
                        AppState.currentQueryType = QueryType.TIME_RANGE;
                        break;
                }

                AppState.searchParams = {};
                fetchFlightData();
            });
        }

        // 添加区间
        const addRangeBtn = document.getElementById('addRangeBtn');
        if (addRangeBtn) {
            addRangeBtn.addEventListener('click', () => {
                const container = document.getElementById('queryRanges');
                const div = document.createElement('div');
                div.className = 'range-item';
                div.innerHTML = `
                    <input type="number" class="layui-input startYear" placeholder="起始值">
                    <span class="range-separator">-</span>
                    <input type="number" class="layui-input endYear" placeholder="结束值">
                    <button type="button" class="layui-btn layui-btn-danger layui-btn-sm removeBtn">删除</button>
                `;
                container.appendChild(div);

                div.querySelector('.removeBtn').addEventListener('click', () => {
                    container.removeChild(div);
                });
            });
        }

        // 搜索按钮
        const searchBtn = document.getElementById('searchBtn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const ranges = Array.from(document.querySelectorAll('#queryRanges .range-item')).map(item => {
                    return {
                        start: item.querySelector('.startYear').value,
                        end: item.querySelector('.endYear').value
                    };
                }).filter(r => r.start && r.end);
                if (ranges.length === 0) {
                    layer.msg('请输入至少一个完整区间，或点击重置查看全部数据', { icon: 2 });
                    return;
                }
                // 确保用左侧菜单选中的类型
                if (!AppState.currentQueryType || AppState.currentQueryType === QueryType.ALL) {
                    AppState.currentQueryType = QueryType.BIRTH_RANGE; // 默认按出生年份查询
                }
                AppState.searchParams = { ranges };
                console.log(AppState.searchParams);
                fetchFlightData(1, AppState.searchParams);
            });
        }

        // 重置按钮
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                document.getElementById('queryRanges').innerHTML = `
                    <div class="range-item">
                        <input type="number" class="layui-input startYear" placeholder="起始值">
                        <span class="range-separator">-</span>
                        <input type="number" class="layui-input endYear" placeholder="结束值">
                        <button type="button" class="layui-btn layui-btn-danger layui-btn-sm removeBtn">删除</button>
                    </div>
                `;
                AppState.searchParams = {};
                AppState.currentQueryType = QueryType.ALL; // 回退到 page
                fetchFlightData();
            });
        }
    });
});