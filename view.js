// 显示通知函数
function showNotification(message, type = 'info') {
    // 检查是否已存在通知元素
    let notification = document.getElementById('notification');
    if (notification) {
        notification.remove();
    }
    
    // 创建新的通知元素
    notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // 设置通知样式
    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '8px',
        color: 'white',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        zIndex: '10000',
        transform: 'translateY(20px)',
        opacity: '0',
        transition: 'transform 0.3s, opacity 0.3s',
        backgroundColor: type === 'success' ? '#48bb78' : type === 'error' ? '#e53e3e' : '#4299e1'
    });
    
    // 添加到文档
    document.body.appendChild(notification);
    
    // 显示通知
    setTimeout(() => {
        notification.style.transform = 'translateY(0)';
        notification.style.opacity = '1';
    }, 10);
    
    // 3秒后隐藏通知
    setTimeout(() => {
        notification.style.transform = 'translateY(20px)';
        notification.style.opacity = '0';
        
        // 动画结束后移除元素
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

document.addEventListener('DOMContentLoaded', function() {
    // 获取URL参数中的笔记ID
    const urlParams = new URLSearchParams(window.location.search);
    const noteId = urlParams.get('id');
    
    // 获取DOM元素
    const noteContainer = document.getElementById('noteContainer');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const backBtnInError = errorMessage.querySelector('.back-btn');
    
    // 设置返回按钮链接
    backBtnInError.href = window.location.origin + window.location.pathname.replace('view.html', 'index.html');
    
    // 显示加载状态
    function showLoading() {
        noteContainer.innerHTML = '<div class="loading-spinner"></div> 正在加载笔记...';
    }
    
    // 显示错误信息的函数（增强版）
    function showError(message) {
        noteContainer.classList.add('hidden');
        // 增强错误显示
        errorMessage.innerHTML = `
            <div class="error-icon">⚠️</div>
            <h3>出错了</h3>
            <p>${message}</p>
            <a href="index.html" class="back-btn">返回首页</a>
        `;
        errorMessage.classList.remove('hidden');
        
        // 显示错误通知
        showNotification(message, 'error');
    }
    
    // 显示加载状态
    showLoading();
    
    // 模拟短暂加载延迟，提升用户体验
    setTimeout(() => {
        // 检查笔记ID是否存在
        if (!noteId || typeof noteId !== 'string') {
            showError('无效的笔记链接，请检查URL是否正确');
            return;
        }
        
        // 从localStorage获取笔记数据
        const storageKey = `quicknote_${noteId}`;
        const noteDataJson = localStorage.getItem(storageKey);
        
        // 检查笔记是否存在
        if (!noteDataJson) {
            showError('笔记不存在或已被销毁');
            return;
        }
        
        try {
            // 解析笔记数据
            const noteData = JSON.parse(noteDataJson);
            
            // 检查必要字段
            if (!noteData.content || typeof noteData.expires !== 'number') {
                localStorage.removeItem(storageKey);
                showError('笔记格式错误，已安全清理');
                return;
            }
            
            // 检查笔记是否过期
            if (Date.now() > noteData.expires) {
                localStorage.removeItem(storageKey);
                showError('笔记已过期');
                return;
            }
            
            // 显示笔记内容（支持简单的格式）
            const formattedContent = noteData.content
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\n/g, '<br>');
            noteContainer.innerHTML = formattedContent;
            
            // 显示成功通知
            showNotification('笔记已安全加载', 'success');
            
            // 短暂延迟后销毁笔记
            setTimeout(() => {
                localStorage.removeItem(storageKey);
                
                // 添加淡出动画
                noteContainer.classList.add('fade-out');
                setTimeout(() => {
                    noteContainer.classList.add('hidden');
                    successMessage.classList.remove('hidden');
                    showNotification('笔记已安全销毁', 'success');
                }, 500);
            }, 3000); // 3秒后销毁，给用户足够时间阅读
            
        } catch (error) {
            console.error('笔记解析错误:', error);
            // 处理JSON解析错误
            localStorage.removeItem(storageKey);
            showError('笔记格式错误，已安全清理');
        }
    }, 800);
    
    // 添加键盘快捷键
    document.addEventListener('keydown', function(e) {
        // Escape 键返回首页
        if (e.key === 'Escape') {
            window.location.href = 'index.html';
        }
        // Delete 或 Backspace 键删除笔记
        if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            localStorage.removeItem(`quicknote_${noteId}`);
            noteContainer.classList.add('fade-out');
            setTimeout(() => {
                showError('笔记已销毁');
            }, 500);
        }
    });
    
    // 为返回按钮添加平滑过渡效果
    if (backBtnInError) {
        backBtnInError.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 添加页面淡出效果
            document.body.classList.add('fade-out');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 300);
        });
    }
    
    // 防止页面刷新/关闭时的意外行为
    window.addEventListener('beforeunload', function(e) {
        console.log('笔记将在您离开页面时自动销毁');
    });
});
