@echo off
chcp 65001
echo ========================================
echo    园区巡更数字可视化平台 - 启动脚本
echo ========================================
echo.

echo [1/3] 检查 Node.js 环境...
node --version
if %errorlevel% neq 0 (
    echo 错误: 未检测到 Node.js，请先安装 Node.js >= 14.0.0
    pause
    exit /b 1
)
echo Node.js 环境正常
echo.

echo [2/3] 安装依赖...
if not exist "node_modules" (
    echo 正在安装根目录依赖...
    npm install
)

if not exist "server\node_modules" (
    echo 正在安装后端依赖...
    cd server
    npm install
    cd ..
)
echo 依赖安装完成
echo.

echo [3/3] 启动服务...
echo 后端服务: http://localhost:3000
echo 前端页面: http://localhost:8080
echo.
echo 按 Ctrl+C 停止服务
echo ========================================
echo.

npm start
