# Download Layui and ECharts dependencies
$layuiUrl = "https://unpkg.com/layui@2.11.5/dist/layui.js"
$layuiCssUrl = "https://unpkg.com/layui@2.11.5/dist/css/layui.css"
$echartsUrl = "https://cdnjs.cloudflare.com/ajax/libs/echarts/6.0.0/echarts.min.js"

# Create directories
New-Item -ItemType Directory -Force -Path "lib/layui/css"
New-Item -ItemType Directory -Force -Path "lib/echarts"

# Download files
Invoke-WebRequest -Uri $layuiUrl -OutFile "lib/layui/layui.js"
Invoke-WebRequest -Uri $layuiCssUrl -OutFile "lib/layui/css/layui.css"
Invoke-WebRequest -Uri $echartsUrl -OutFile "lib/echarts/echarts.min.js"

Write-Host "Dependencies downloaded successfully!"