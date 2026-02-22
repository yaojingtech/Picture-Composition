document.addEventListener('DOMContentLoaded', () => {

    // ================= 打印 / 导出为 PDF =================
    const printBtn = document.getElementById('printBtn');
    printBtn.addEventListener('click', () => {
        window.print();
    });

    // ================= 截图为 PNG =================
    const screenshotBtn = document.getElementById('screenshotBtn');
    const worksheetCanvas = document.getElementById('worksheetCanvas');

    screenshotBtn.addEventListener('click', async () => {
        screenshotBtn.textContent = '⏳ 生成中…';
        screenshotBtn.disabled = true;

        const scale = window.devicePixelRatio || 2;
        const width = worksheetCanvas.offsetWidth;
        const height = worksheetCanvas.offsetHeight;

        try {
            const dataUrl = await domtoimage.toPng(worksheetCanvas, {
                width: width * scale,
                height: height * scale,
                style: {
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    width: width + 'px',
                    height: height + 'px',
                }
            });
            const link = document.createElement('a');
            const title = document.getElementById('displaySideTitle').textContent || '看图写话';
            link.download = `${title}.png`;
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error('截图失败', err);
            alert('截图失败，请检查控制台错误信息');
        } finally {
            screenshotBtn.textContent = '📸 截图为 PNG';
            screenshotBtn.disabled = false;
        }
    });

});
