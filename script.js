// 模拟飞行数据
const mockFlightData = [
    {
        id: '1',
        gender: '男',
        aircraftModel: 'Boeing 777-300ER',
        airline: '中国国际航空',
        route: '北京 → 纽约',
        mileage: 11000,
        flightTime: 14,
        passengerBirthYear: 1985,
        date: '2024-01-15'
    },
    {
        id: '2',
        gender: '女',
        aircraftModel: 'Airbus A350-900',
        airline: '东方航空',
        route: '上海 → 巴黎',
        mileage: 9500,
        flightTime: 12,
        passengerBirthYear: 1990,
        date: '2024-02-20'
    },
    {
        id: '3',
        gender: '男',
        aircraftModel: 'Boeing 787-9',
        airline: '南方航空',
        route: '广州 → 洛杉矶',
        mileage: 12000,
        flightTime: 15,
        passengerBirthYear: 1988,
        date: '2024-03-10'
    },
    {
        id: '4',
        gender: '女',
        aircraftModel: 'Airbus A380',
        airline: '阿联酋航空',
        route: '迪拜 → 悉尼',
        mileage: 8500,
        flightTime: 14,
        passengerBirthYear: 1992,
        date: '2024-04-05'
    },
    {
        id: '5',
        gender: '男',
        aircraftModel: 'Boeing 777-200LR',
        airline: '新加坡航空',
        route: '新加坡 → 伦敦',
        mileage: 10500,
        flightTime: 13,
        passengerBirthYear: 1987,
        date: '2024-05-12'
    },
    {
        id: '6',
        gender: '女',
        aircraftModel: 'Airbus A330-300',
        airline: '海南航空',
        route: '北京 → 东京',
        mileage: 2100,
        flightTime: 3,
        passengerBirthYear: 1995,
        date: '2024-06-18'
    },
    {
        id: '7',
        gender: '男',
        aircraftModel: 'Boeing 737-800',
        airline: '春秋航空',
        route: '上海 → 首尔',
        mileage: 850,
        flightTime: 2,
        passengerBirthYear: 1993,
        date: '2024-07-22'
    },
    {
        id: '8',
        gender: '女',
        aircraftModel: 'Airbus A321neo',
        airline: '厦门航空',
        route: '厦门 → 台北',
        mileage: 270,
        flightTime: 1,
        passengerBirthYear: 1991,
        date: '2024-08-08'
    }
];

// 全局变量
let currentData = [...mockFlightData];
let hasSearched = false;
let barChart = null;
let pieChart = null;
let lineChart = null;
let currentSearchType = ''; // 'birthYear', 'mileage', 'flightTime'

// DOM元素
const birthYearMinInput = document.getElementById('birthYearMin');
const birthYearMaxInput = document.getElementById('birthYearMax');
const mileageMinInput = document.getElementById('mileageMin');
const mileageMaxInput = document.getElementById('mileageMax');
const flightTimeMinInput = document.getElementById('flightTimeMin');
const flightTimeMaxInput = document.getElementById('flightTimeMax');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const chartSection = document.getElementById('chartSection');
const dataList = document.getElementById('dataList');

// 初始化
layui.use(['layer', 'form', 'element'], function(){
    const layer = layui.layer;
    const form = layui.form;
    const element = layui.element;

    // 初始化页面
    renderDataList(currentData);
    initializeCharts();
    
    // 左侧导航切换事件
    element.on('nav(queryNav)', function(elem) {
        const layId = elem.attr('lay-id');
        
        // 隐藏所有查询面板
        ['birthYearQueryPanel', 'mileageQueryPanel', 'flightTimeQueryPanel'].forEach(panelId => {
            document.getElementById(panelId).style.display = 'none';
        });

        // 显示当前选中的查询面板
        switch(layId) {
            case 'birthYearQuery':
                document.getElementById('birthYearQueryPanel').style.display = 'block';
                break;
            case 'mileageQuery':
                document.getElementById('mileageQueryPanel').style.display = 'block';
                break;
            case 'flightTimeQuery':
                document.getElementById('flightTimeQueryPanel').style.display = 'block';
                break;
        }
    });
    
    // 出生年份查询事件
    document.getElementById('birthYearSearchBtn').addEventListener('click', () => {
        handleSearch('birthYear');
    });
    document.getElementById('birthYearResetBtn').addEventListener('click', () => {
        handleReset('birthYear');
    });

    // 飞行里程查询事件
    document.getElementById('mileageSearchBtn').addEventListener('click', () => {
        handleSearch('mileage');
    });
    document.getElementById('mileageResetBtn').addEventListener('click', () => {
        handleReset('mileage');
    });

    // 飞行时间查询事件
    document.getElementById('flightTimeSearchBtn').addEventListener('click', () => {
        handleSearch('flightTime');
    });
    document.getElementById('flightTimeResetBtn').addEventListener('click', () => {
        handleReset('flightTime');
    });
});

// 处理搜索
function handleSearch(searchType) {
    const parseNumber = (val) => {
        const n = parseInt((val || '').trim(), 10);
        return Number.isFinite(n) ? n : null;
    };

    let birthMin, birthMax, mileageMin, mileageMax, timeMin, timeMax;

    // 根据查询类型获取对应的输入值
    switch(searchType) {
        case 'birthYear':
            birthMin = parseNumber(document.getElementById('birthYearMin').value);
            birthMax = parseNumber(document.getElementById('birthYearMax').value);
            break;
        case 'mileage':
            mileageMin = parseNumber(document.getElementById('mileageMin').value);
            mileageMax = parseNumber(document.getElementById('mileageMax').value);
            break;
        case 'flightTime':
            timeMin = parseNumber(document.getElementById('flightTimeMin').value);
            timeMax = parseNumber(document.getElementById('flightTimeMax').value);
            break;
    }

    // 验证搜索条件
    if (!validateSearchConditions(searchType, {
        birthMin, birthMax, 
        mileageMin, mileageMax, 
        timeMin, timeMax
    })) {
        return;
    }

    // 执行搜索
    let filteredData = [...mockFlightData];
    
    switch(searchType) {
        case 'birthYear':
            filteredData = filterByBirthYear(filteredData, birthMin, birthMax);
            break;
        case 'mileage':
            filteredData = filterByMileage(filteredData, mileageMin, mileageMax);
            break;
        case 'flightTime':
            filteredData = filterByFlightTime(filteredData, timeMin, timeMax);
            break;
    }

    currentData = filteredData;
    currentSearchType = searchType;
    hasSearched = true;

    // 显示结果
    document.getElementById('chartSection').style.display = 'block';
    renderDataList(currentData);
    updateCharts(currentData, searchType);
    
    // 强制触发图表resize
    requestAnimationFrame(() => {
        if (barChart) barChart.resize();
        if (pieChart) pieChart.resize();
        if (lineChart) lineChart.resize();
    });
}

// 验证搜索条件
function validateSearchConditions(searchType, conditions) {
    const {birthMin, birthMax, mileageMin, mileageMax, timeMin, timeMax} = conditions;
    
    switch(searchType) {
        case 'birthYear':
            if (birthMin != null && birthMax != null && birthMin > birthMax) {
                layui.use('layer', function(){
                    const layer = layui.layer;
                    layer.msg('出生年份最小值不能大于最大值', {icon: 2});
                });
                return false;
            }
            break;
        case 'mileage':
            if (mileageMin != null && mileageMax != null && mileageMin > mileageMax) {
                layui.use('layer', function(){
                    const layer = layui.layer;
                    layer.msg('飞行里程最小值不能大于最大值', {icon: 2});
                });
                return false;
            }
            break;
        case 'flightTime':
            if (timeMin != null && timeMax != null && timeMin > timeMax) {
                layui.use('layer', function(){
                    const layer = layui.layer;
                    layer.msg('飞行时间最小值不能大于最大值', {icon: 2});
                });
                return false;
            }
            break;
    }
    return true;
}

// 按出生年份筛选
function filterByBirthYear(data, min, max) {
    return data.filter(flight => {
        const year = flight.passengerBirthYear;
        if (min != null && year < min) return false;
        if (max != null && year > max) return false;
        return true;
    });
}

// 按飞行里程筛选
function filterByMileage(data, min, max) {
    return data.filter(flight => {
        const mileage = flight.mileage;
        if (min != null && mileage < min) return false;
        if (max != null && mileage > max) return false;
        return true;
    });
}

// 按飞行时间筛选
function filterByFlightTime(data, min, max) {
    return data.filter(flight => {
        const time = flight.flightTime;
        if (min != null && time < min) return false;
        if (max != null && time > max) return false;
        return true;
    });
}

// 处理重置
function handleReset(searchType) {
    // 根据查询类型重置对应的输入框
    switch(searchType) {
        case 'birthYear':
            document.getElementById('birthYearMin').value = '';
            document.getElementById('birthYearMax').value = '';
            break;
        case 'mileage':
            document.getElementById('mileageMin').value = '';
            document.getElementById('mileageMax').value = '';
            break;
        case 'flightTime':
            document.getElementById('flightTimeMin').value = '';
            document.getElementById('flightTimeMax').value = '';
            break;
    }

    currentData = [...mockFlightData];
    currentSearchType = '';
    hasSearched = false;

    document.getElementById('chartSection').style.display = 'none';
    renderDataList(currentData);
}

// 渲染数据列表
function renderDataList(data) {
    if (data.length === 0) {
        dataList.innerHTML = `
            <div class="empty-state">
                暂无数据
            </div>
        `;
        return;
    }

    const listHTML = data.map(flight => `
        <div class="data-item">
            <div class="data-info">
                <div>
                    <div class="data-label">用户ID</div>
                    <div class="data-value">${flight.id}</div>
                </div>
                <div>
                    <div class="data-label">性别</div>
                    <div class="data-value">${flight.gender}</div>
                </div>
                <div>
                    <div class="data-label">出生年份</div>
                    <div class="data-value">${flight.passengerBirthYear} 年</div>
                </div>
                <div>
                    <div class="data-label">飞行里程</div>
                    <div class="data-value">${flight.mileage.toLocaleString()} 公里</div>
                </div>
                <div>
                    <div class="data-label">飞行时长</div>
                    <div class="data-value">${flight.flightTime} 小时</div>
                </div>
            </div>
        </div>
    `).join('');

    dataList.innerHTML = listHTML;
}

// 初始化图表
function initializeCharts() {
    const barChartDom = document.getElementById('barChart');
    const pieChartDom = document.getElementById('pieChart');
    const lineChartDom = document.getElementById('lineChart');

    barChart = echarts.init(barChartDom);
    pieChart = echarts.init(pieChartDom);
    lineChart = echarts.init(lineChartDom);

    // 响应式处理
    window.addEventListener('resize', function() {
        if (barChart) barChart.resize();
        if (pieChart) pieChart.resize();
        if (lineChart) lineChart.resize();
    });
}

// 更新图表
function updateCharts(data, searchType) {
    if (data.length === 0) return;

    switch(searchType) {
        case 'birthYear':
            updateBirthYearCharts(data);
            break;
        case 'mileage':
            updateMileageCharts(data);
            break;
        case 'flightTime':
            updateFlightTimeCharts(data);
            break;
    }
}

// 更新出生年份查询的图表
function updateBirthYearCharts(data) {
    // 获取当前查询的年龄区间
    const birthMin = parseNumber(document.getElementById('birthYearMin').value);
    const birthMax = parseNumber(document.getElementById('birthYearMax').value);

    // 用户自定义年龄区间段
    const userDefinedAgeRanges = [
        { min: birthMin, max: birthMax, label: '用户定义区间' }
    ];

    // 如果用户未定义具体区间，则使用默认区间
    if (birthMin == null && birthMax == null) {
        userDefinedAgeRanges.push(
            { min: 1980, max: 1990, label: '1980-1990' },
            { min: 1990, max: 2000, label: '1990-2000' },
            { min: 2000, max: 2010, label: '2000-2010' }
        );
    }

    // 统计各年龄区间的数据
    const ageGroupStats = userDefinedAgeRanges.map(range => {
        const filteredFlights = data.filter(flight => {
            const year = flight.passengerBirthYear;
            if (range.min != null && year < range.min) return false;
            if (range.max != null && year > range.max) return false;
            return true;
        });

        // 统计性别分布
        const genderStats = filteredFlights.reduce((acc, flight) => {
            acc[flight.gender] = (acc[flight.gender] || 0) + 1;
            return acc;
        }, {});

        return {
            label: range.label,
            count: filteredFlights.length,
            genderStats: genderStats,
            avgMileage: filteredFlights.length > 0 
                ? Math.round(filteredFlights.reduce((sum, f) => sum + f.mileage, 0) / filteredFlights.length)
                : 0,
            avgFlightTime: filteredFlights.length > 0
                ? Math.round(filteredFlights.reduce((sum, f) => sum + f.flightTime, 0) / filteredFlights.length * 10) / 10
                : 0
        };
    });

    // 柱状图：年龄区间统计
    const barOption = {
        title: { 
            text: '年龄区间飞行数据统计', 
            subtext: '记录数量与性别分布',
            left: 'center' 
        },
        tooltip: { 
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
        },
        legend: { 
            data: ['记录总数', '男性', '女性'],
            top: 30 
        },
        xAxis: { 
            type: 'category', 
            data: ageGroupStats.map(group => group.label),
            name: '年龄区间' 
        },
        yAxis: { 
            type: 'value', 
            name: '记录数量',
            axisLabel: { formatter: '{value} 条' }
        },
        series: [
            {
                name: '记录总数',
                type: 'bar',
                data: ageGroupStats.map(group => group.count),
                itemStyle: { color: '#5470c6' },
                label: {
                    show: true,
                    position: 'top'
                }
            },
            {
                name: '男性',
                type: 'bar',
                data: ageGroupStats.map(group => group.genderStats['男'] || 0),
                itemStyle: { color: '#91cc75' }
            },
            {
                name: '女性',
                type: 'bar',
                data: ageGroupStats.map(group => group.genderStats['女'] || 0),
                itemStyle: { color: '#fac858' }
            }
        ]
    };

    // 饼图：年龄区间平均里程分布
    const pieOption = {
        title: { 
            text: '年龄区间平均飞行里程', 
            subtext: '不同年龄段的平均里程',
            left: 'center' 
        },
        tooltip: { 
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} 公里 ({d}%)'
        },
        legend: {
            orient: 'vertical',
            left: 'left'
        },
        series: [{
            name: '平均飞行里程',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
                borderRadius: 10,
                borderColor: '#fff',
                borderWidth: 2
            },
            label: {
                show: false,
                position: 'center'
            },
            emphasis: {
                label: {
                    show: true,
                    fontSize: '14',
                    fontWeight: 'bold'
                }
            },
            labelLine: {
                show: false
            },
            data: ageGroupStats.map(group => ({
                name: group.label,
                value: group.avgMileage
            }))
        }]
    };

    barChart.setOption(barOption);
    pieChart.setOption(pieOption);
}

// 辅助函数：安全地解析数字
function parseNumber(val) {
    const n = parseInt((val || '').trim(), 10);
    return Number.isFinite(n) ? n : null;
}

// 更新飞行里程查询的图表
function updateMileageCharts(data) {
    // 精细化里程区间
    const mileageRanges = [
        { min: 0, max: 1000, label: '超短途\n0-1000km' },
        { min: 1000, max: 3000, label: '短途\n1000-3000km' },
        { min: 3000, max: 6000, label: '中途\n3000-6000km' },
        { min: 6000, max: 10000, label: '远程\n6000-10000km' },
        { min: 10000, max: Infinity, label: '超远程\n10000km+' }
    ];

    const rangeStats = mileageRanges.map(range => {
        const filteredFlights = data.filter(flight => 
            flight.mileage >= range.min && flight.mileage < range.max
        );

        return {
            label: range.label,
            count: filteredFlights.length,
            airlines: filteredFlights.reduce((acc, flight) => {
                acc[flight.airline] = (acc[flight.airline] || 0) + 1;
                return acc;
            }, {})
        };
    });

    // 柱状图：里程区间航班分布
    const barOption = {
        title: { 
            text: '飞行里程区间分布', 
            subtext: '航班数量与里程段分析',
            left: 'center' 
        },
        tooltip: { trigger: 'axis' },
        xAxis: { 
            type: 'category', 
            data: rangeStats.map(r => r.label),
            axisLabel: { 
                interval: 0, 
                rotate: 30 
            }
        },
        yAxis: { 
            type: 'value', 
            name: '航班数量',
            axisLabel: { formatter: '{value} 架' }
        },
        series: [{
            type: 'bar',
            data: rangeStats.map(r => r.count),
            itemStyle: { 
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    {offset: 0, color: '#5470c6'},
                    {offset: 1, color: '#91cc75'}
                ])
            },
            label: {
                show: true,
                position: 'top'
            }
        }]
    };

    // 饼图：里程区间航空公司占比
    const pieData = rangeStats.flatMap(range => 
        Object.entries(range.airlines).map(([airline, count]) => ({
            name: `${range.label.split('\n')[0]} - ${airline}`,
            value: count
        }))
    );

    const pieOption = {
        title: { 
            text: '里程区间航空公司分布', 
            subtext: '不同里程段的航空公司市场份额',
            left: 'center' 
        },
        tooltip: { 
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} 架 ({d}%)'
        },
        series: [{
            name: '里程区间航空公司',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            label: {
                show: false,
                position: 'center'
            },
            emphasis: {
                label: {
                    show: true,
                    fontSize: '14',
                    fontWeight: 'bold'
                }
            },
            labelLine: { show: false },
            data: pieData
        }]
    };

    barChart.setOption(barOption);
    pieChart.setOption(pieOption);
}

// 更新飞行时间查询的图表
function updateFlightTimeCharts(data) {
    // 精细化时间区间
    const timeRanges = [
        { min: 0, max: 2, label: '超短途\n0-2小时' },
        { min: 2, max: 4, label: '短途\n2-4小时' },
        { min: 4, max: 6, label: '中途\n4-6小时' },
        { min: 6, max: 10, label: '长途\n6-10小时' },
        { min: 10, max: Infinity, label: '超长途\n10小时+' }
    ];

    const rangeStats = timeRanges.map(range => {
        const filteredFlights = data.filter(flight => 
            flight.flightTime >= range.min && flight.flightTime < range.max
        );

        return {
            label: range.label,
            count: filteredFlights.length,
            cumulativePercent: 0,
            airlines: filteredFlights.reduce((acc, flight) => {
                acc[flight.airline] = (acc[flight.airline] || 0) + 1;
                return acc;
            }, {})
        };
    });

    // 计算累积百分比
    let total = rangeStats.reduce((sum, range) => sum + range.count, 0);
    rangeStats.reduce((acc, range) => {
        range.cumulativePercent = Math.round((acc + range.count) / total * 100);
        return acc + range.count;
    }, 0);

    // 折线图：飞行时间趋势
    const lineOption = {
        title: { 
            text: '飞行时间分布趋势', 
            subtext: '航班数量与累积百分比',
            left: 'center' 
        },
        tooltip: { trigger: 'axis' },
        legend: {
            data: ['航班数量', '累积百分比'],
            top: 30
        },
        xAxis: { 
            type: 'category', 
            data: rangeStats.map(r => r.label),
            axisLabel: { 
                interval: 0, 
                rotate: 30 
            }
        },
        yAxis: [
            { 
                type: 'value', 
                name: '航班数量',
                position: 'left',
                axisLabel: { formatter: '{value} 架' }
            },
            { 
                type: 'value', 
                name: '累积百分比',
                position: 'right',
                axisLabel: { formatter: '{value}%' }
            }
        ],
        series: [
            {
                name: '航班数量',
                type: 'bar',
                data: rangeStats.map(r => r.count),
                itemStyle: { color: '#5470c6' }
            },
            {
                name: '累积百分比',
                type: 'line',
                yAxisIndex: 1,
                data: rangeStats.map(r => r.cumulativePercent),
                itemStyle: { color: '#91cc75' },
                lineStyle: { width: 3 }
            }
        ]
    };

    // 饼图：飞行时间航空公司分布
    const pieData = rangeStats.flatMap(range => 
        Object.entries(range.airlines).map(([airline, count]) => ({
            name: `${range.label.split('\n')[0]} - ${airline}`,
            value: count
        }))
    );

    const pieOption = {
        title: { 
            text: '飞行时间航空公司分布', 
            subtext: '不同时间段的航空公司市场份额',
            left: 'center' 
        },
        tooltip: { 
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} 架 ({d}%)'
        },
        series: [{
            name: '飞行时间航空公司',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '50%'],
            data: pieData,
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };

    barChart.setOption(lineOption);
    pieChart.setOption(pieOption);
}