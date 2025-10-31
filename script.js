// 生成唯一ID
function generateUniqueId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// 创建笔记
function createNote() {
    const content = document.getElementById('noteContent').value.trim();
    if (!content) {
        showNotification('请输入笔记内容', 'error');
        return;
    }

    // 生成唯一ID
    const noteId = generateUniqueId();
    // 构建分享链接
    const noteUrl = `${window.location.origin}${window.location.pathname.replace('index.html', 'view.html')}?id=${noteId}`;
    
    // 设置24小时过期时间
    const expires = Date.now() + 24 * 60 * 60 * 1000;
    
    // 存储笔记数据（包含内容和过期时间）
    const noteData = {
        content: content,
        expires: expires
    };
    
    localStorage.setItem(`quicknote_${noteId}`, JSON.stringify(noteData));

    // 显示结果
    const resultElement = document.getElementById('result');
    const noteLinkElement = document.getElementById('noteLink');
    
    noteLinkElement.href = noteUrl;
    noteLinkElement.textContent = noteUrl;
    resultElement.classList.remove('hidden');
    
    // 平滑滚动到结果区域
    resultElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // 清空文本框
    document.getElementById('noteContent').value = '';
    
    // 显示成功通知
    showNotification('笔记创建成功！', 'success');
}

// 复制链接到剪贴板
function copyToClipboard() {
    const link = document.getElementById('noteLink').href;
    const copyBtn = document.getElementById('copyBtn');
    
    // 复制到剪贴板
    navigator.clipboard.writeText(link)
        .then(() => {
            const originalText = copyBtn.textContent;
            
            // 显示复制成功提示
            copyBtn.textContent = '已复制！';
            copyBtn.style.backgroundColor = '#48bb78';
            copyBtn.style.color = 'white';
            
            // 显示通知
            showNotification('链接已复制到剪贴板', 'success');
            
            // 2秒后恢复按钮状态
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.backgroundColor = '';
                copyBtn.style.color = '';
            }, 2000);
        })
        .catch(err => {
            // 降级方案：使用提示框显示链接
            showNotification('复制失败，请手动复制链接', 'error');
            alert('复制失败，请手动复制链接：\n' + link);
        });
}

// 创建新笔记
function createNewNote() {
    // 隐藏结果区域
    const resultElement = document.getElementById('result');
    resultElement.classList.add('hidden');
    
    // 清空并聚焦文本框
    const noteContentElement = document.getElementById('noteContent');
    noteContentElement.value = '';
    noteContentElement.focus();
    
    // 平滑滚动到文本框
    noteContentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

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

// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', function() {
    // 平滑滚动支持
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // 自动聚焦到文本框
    const noteContentElement = document.getElementById('noteContent');
    if (noteContentElement) {
        // 短暂延迟确保页面完全加载
        setTimeout(() => {
            noteContentElement.focus();
        }, 500);
    }
    
    // 添加键盘快捷键
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter 快速创建笔记
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            createNote();
        }
    });
});
