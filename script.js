// 等待整个网页（HTML）加载完毕后再执行这些代码
document.addEventListener('DOMContentLoaded', () => {

    // ================= 1. 自动生成 196 个汉字方格 =================
    const gridContainer = document.getElementById('characterGrid');
    const COLS = 14;
    const ROWS = 14;
    const totalCells = COLS * ROWS; // 14 列 x 14 行 = 196 个格子

    for (let i = 1; i <= totalCells; i++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';

        // 第 7 行末（第 98 格）和第 14 行末（第 196 格）加数字标记
        if (i === COLS * 7) {
            const marker = document.createElement('div');
            marker.className = 'row-marker';
            marker.textContent = String(COLS * 7);
            cell.appendChild(marker);
        } else if (i === totalCells) {
            const marker = document.createElement('div');
            marker.className = 'row-marker';
            marker.textContent = String(totalCells);
            cell.appendChild(marker);
        }

        gridContainer.appendChild(cell);
    }

    // ================= 2. 魔法换肤：实时修改主题颜色 =================
    const themeColorInput = document.getElementById('themeColor');
    themeColorInput.addEventListener('input', (event) => {
        // 获取选中的颜色值
        const newColor = event.target.value;
        // 修改 CSS 里的 --theme-color 变量，实现全局一键变色
        document.documentElement.style.setProperty('--theme-color', newColor);
    });

    // ================= 3. 文字实时同步预览 =================
    // 这是一个小工具函数，把左边输入框的内容实时同步到右边显示的盒子里
    const syncText = (inputId, displayId) => {
        const inputElement = document.getElementById(inputId);
        const displayElement = document.getElementById(displayId);
        
        inputElement.addEventListener('input', (event) => {
            displayElement.textContent = event.target.value;
        });
    };

    // 绑定左上、左中、左下的文字
    syncText('sideTopText', 'displaySideTop');
    syncText('sideTitleText', 'displaySideTitle');
    syncText('sideBottomText', 'displaySideBottom');

    // ================= 4. 处理图片上传和预览 =================
    const imageUpload = document.getElementById('imageUpload');
    const displayMainImage = document.getElementById('displayMainImage');

    function loadImageFile(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            displayMainImage.innerHTML = `<img src="${e.target.result}" alt="看图写话图片" style="width: 100%; height: 100%; object-fit: contain;">`;
            displayMainImage.style.border = 'none';
            displayMainImage.style.background = 'transparent';
            displayMainImage.style.cursor = 'pointer';
        };
        reader.readAsDataURL(file);
    }

    // 左侧上传控件
    imageUpload.addEventListener('change', (event) => {
        loadImageFile(event.target.files[0]);
    });

    // 点击图片区域也触发上传（创建隐藏 input 代理点击）
    displayMainImage.style.cursor = 'pointer';
    displayMainImage.addEventListener('click', () => {
        const proxy = document.createElement('input');
        proxy.type = 'file';
        proxy.accept = 'image/*';
        proxy.addEventListener('change', (e) => {
            loadImageFile(e.target.files[0]);
            // 同步更新左侧控件的文件名显示
            const dt = new DataTransfer();
            dt.items.add(e.target.files[0]);
            imageUpload.files = dt.files;
        });
        proxy.click();
    });

    // ================= 5. 范文填入格子 =================
    const essayInput = document.getElementById('essayInput');
    const essayCounter = document.getElementById('essayCounter');

    function renderEssay() {
        const raw = essayInput.value;
        const lines = raw.split('\n');
        const titleLine = lines[0] || '';

        // 第一行：标题居中填入第 1 行（14 格）
        const titleChars = Array.from(titleLine);
        const titleRow = new Array(COLS).fill('');
        if (titleChars.length > 0) {
            const start = Math.floor((COLS - Math.min(titleChars.length, COLS)) / 2);
            titleChars.slice(0, COLS).forEach((ch, i) => {
                titleRow[start + i] = ch;
            });
        }

        // 正文从第 2 行开始填，每段开头空两字符，最多 (ROWS-1)*COLS 个字
        const bodyParagraphs = lines.slice(1);
        const bodyText = bodyParagraphs.map(p => '\u3000\u3000' + p).join('');
        const bodyChars = Array.from(bodyText).slice(0, (ROWS - 1) * COLS);

        // 合并：标题行 + 正文
        const allChars = [...titleRow, ...bodyChars];

        // 更新计数器（标题实际字数 + 正文含缩进字数）
        const usedCount = titleChars.slice(0, COLS).length + bodyChars.length;
        essayCounter.textContent = `已用 ${usedCount} / ${totalCells} 格`;

        // 写入格子
        const cells = gridContainer.querySelectorAll('.grid-cell');
        cells.forEach((cell, idx) => {
            // 保留 row-marker，只更新文字节点
            const existing = cell.querySelector('.cell-char');
            const ch = allChars[idx] || '';
            if (existing) {
                existing.textContent = ch;
            } else {
                const span = document.createElement('span');
                span.className = 'cell-char';
                span.textContent = ch;
                cell.appendChild(span);
            }
        });
    }

    essayInput.addEventListener('input', renderEssay);
    renderEssay(); // 初始化一次

    // ================= 6. 字体切换 =================
    const fontSelect = document.getElementById('fontSelect');
    fontSelect.addEventListener('change', (event) => {
        document.documentElement.style.setProperty('--body-font', event.target.value);
    });

});