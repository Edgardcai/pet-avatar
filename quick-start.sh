#!/bin/bash

# 宠物电子分身 - 快速启动脚本

set -e

echo "🐾 宠物电子分身 - 快速启动脚本"
echo "=================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未安装Node.js，请先安装Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ 错误：Node.js版本过低，需要18+，当前版本：$(node -v)"
    exit 1
fi

echo -e "${GREEN}✓ Node.js 版本检查通过：$(node -v)${NC}"
echo ""

# 函数：安装并启动后端
setup_backend() {
    echo -e "${BLUE}📦 设置后端...${NC}"
    cd backend-node

    # 检查node_modules
    if [ ! -d "node_modules" ]; then
        echo "安装依赖..."
        npm install
    fi

    # 初始化数据库
    echo "初始化数据库..."
    npx prisma generate > /dev/null 2>&1
    npx prisma db push > /dev/null 2>&1

    echo -e "${GREEN}✓ 后端准备完成${NC}"
    cd ..
}

# 函数：安装并启动前端
setup_frontend() {
    echo -e "${BLUE}📦 设置前端...${NC}"
    cd frontend

    # 检查node_modules
    if [ ! -d "node_modules" ]; then
        echo "安装依赖..."
        npm install
    fi

    # 检查.env
    if [ ! -f ".env" ]; then
        echo "创建.env配置文件..."
        cp .env.example .env
    fi

    echo -e "${GREEN}✓ 前端准备完成${NC}"
    cd ..
}

# 主菜单
echo "请选择操作："
echo "1) 首次安装（安装所有依赖）"
echo "2) 启动后端"
echo "3) 启动前端"
echo "4) 同时启动前后端（推荐）"
echo "5) 清理并重新安装"
echo ""
read -p "请输入选项 (1-5): " choice

case $choice in
    1)
        echo -e "${BLUE}🚀 开始首次安装...${NC}"
        setup_backend
        setup_frontend
        echo ""
        echo -e "${GREEN}✓ 安装完成！${NC}"
        echo ""
        echo "现在可以运行选项4来启动项目"
        ;;
    2)
        echo -e "${BLUE}🚀 启动后端...${NC}"
        cd backend-node
        npm run dev
        ;;
    3)
        echo -e "${BLUE}🚀 启动前端...${NC}"
        cd frontend
        npm run dev
        ;;
    4)
        echo -e "${BLUE}🚀 同时启动前后端...${NC}"
        echo ""
        echo -e "${GREEN}后端将运行在: http://localhost:3000${NC}"
        echo -e "${GREEN}前端将运行在: http://localhost:5173${NC}"
        echo ""
        echo "按 Ctrl+C 可以停止服务"
        echo ""

        # 在后台启动后端
        cd backend-node
        npm run dev &
        BACKEND_PID=$!
        cd ..

        # 等待后端启动
        sleep 3

        # 启动前端
        cd frontend
        npm run dev

        # 如果前端停止，也停止后端
        kill $BACKEND_PID 2>/dev/null
        ;;
    5)
        echo -e "${BLUE}🧹 清理并重新安装...${NC}"
        read -p "确定要删除所有node_modules吗？(y/n): " confirm
        if [ "$confirm" = "y" ]; then
            rm -rf backend-node/node_modules
            rm -rf frontend/node_modules
            rm -rf backend-node/prisma/dev.db
            rm -rf backend-node/prisma/dev.db-journal
            echo "清理完成"
            setup_backend
            setup_frontend
            echo -e "${GREEN}✓ 重新安装完成！${NC}"
        else
            echo "取消操作"
        fi
        ;;
    *)
        echo "无效选项"
        exit 1
        ;;
esac

echo ""
echo "完成！🎉"
