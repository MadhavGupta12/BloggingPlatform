// Global variables
let currentUser = null;
let currentPage = 1;
let currentSearch = '';
let currentCategory = '';
let editor = null;
let isDarkMode = false;
let loadingScreenTimeout;
let currentTheme = 'default';
let isAnimating = false;

// Theme System
const themes = {
  'default': {
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #667eea 100%)',
    primary: '#667eea',
    secondary: '#764ba2',
    accent: '#f093fb'
  },
  'neon': {
    gradient: 'linear-gradient(135deg, #FF10F0 0%, #00F5FF 25%, #667eea 50%, #FF10F0 100%)',
    primary: '#FF10F0',
    secondary: '#00F5FF',
    accent: '#667eea'
  },
  'sunset': {
    gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 25%, #4ECDC4 50%, #FF6B6B 100%)',
    primary: '#FF6B6B',
    secondary: '#FFE66D',
    accent: '#4ECDC4'
  },
  'ocean': {
    gradient: 'linear-gradient(135deg, #00F5FF 0%, #667eea 25%, #1e3a5f 50%, #00F5FF 100%)',
    primary: '#00F5FF',
    secondary: '#667eea',
    accent: '#1e3a5f'
  },
  'cyber': {
    gradient: 'linear-gradient(135deg, #FF006E 0%, #8338EC 25%, #3A86FF 50%, #FF006E 100%)',
    primary: '#FF006E',
    secondary: '#8338EC',
    accent: '#3A86FF'
  },
  'nature': {
    gradient: 'linear-gradient(135deg, #00FFA3 0%, #00D9A3 25%, #43e97b 50%, #00FFA3 100%)',
    primary: '#00FFA3',
    secondary: '#00D9A3',
    accent: '#43e97b'
  }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  checkAuthStatus();
  showSection('home');
  updateTimeBasedGreeting();

  // Hide loading screen after 2 seconds
  loadingScreenTimeout = setTimeout(() => {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.style.transition = 'opacity 0.5s ease-out';
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
      loadingScreen.style.display = 'none';
    }, 500);
  }, 2000);
});

// Time-based greeting function
function updateTimeBasedGreeting() {
  const greetingElement = document.getElementById('timeGreeting');
  const hour = new Date().getHours();
  let greeting = '';
  let emoji = '';
  
  if (hour >= 5 && hour < 12) {
    greeting = 'Good morning';
    emoji = '☀️';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good afternoon';
    emoji = '🌤️';
  } else if (hour >= 17 && hour < 21) {
    greeting = 'Good evening';
    emoji = '🌆';
  } else {
    greeting = 'Good night';
    emoji = '🌙';
  }
  
  const userName = currentUser ? `, ${currentUser.name.split(' ')[0]}` : '';
  greetingElement.innerHTML = `${greeting}${userName}! ${emoji} Welcome to <span class="gradient-primary bg-clip-text text-transparent">BlogHub</span>`;
}

// Initialize CKEditor
function initializeEditor() {
  if (editor) return;

  ClassicEditor
    .create(document.querySelector('#content'), {
      toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote'],
      placeholder: 'Write your amazing blog content here...'
    })
    .then(editorInstance => {
      editor = editorInstance;
    })
    .catch(error => {
      console.error(error);
    });
}

// Initialize app
function initializeApp() {
  // Add event listeners
  document.getElementById('searchInput').addEventListener('input', debounce(handleSearch, 300));
  document.getElementById('categoryFilter').addEventListener('change', handleCategoryFilter);

  // Enhanced Theme Toggle with Theme Menu
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', () => {
    showThemeSelector();
  });

  // Check saved theme
  const savedTheme = localStorage.getItem('theme') || 'default';
  applyTheme(savedTheme);

  // Add parallax effect to body
  document.body.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    document.body.style.backgroundPosition = `calc(50% + ${x}px) calc(50% + ${y}px)`;
  });

  // Scroll animations observer
  const observerOptions = {
    threshold: 0.1
  };

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-slide-up');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all cards and sections
  document.querySelectorAll('.card-hover, .section h2, .section p').forEach(el => {
    scrollObserver.observe(el);
  });

  // Initialize editor when create section is shown
  const createSection = document.getElementById('createSection');
  const sectionObserver = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
        if (!createSection.classList.contains('hidden')) {
          setTimeout(initializeEditor, 100);
        }
      }
    });
  });
  sectionObserver.observe(createSection, { attributes: true });
}

// Theme Functions
function showThemeSelector() {
  const themeMenu = document.createElement('div');
  themeMenu.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in';
  themeMenu.id = 'themeMenu';
  themeMenu.innerHTML = `
    <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 animate-scale shadow-2xl">
      <div class="text-center mb-6">
        <h3 class="text-2xl font-bold mb-2">🎨 Choose Your Vibe! ✨</h3>
        <p class="text-gray-600">Pick a theme that matches your mood 💫</p>
      </div>
      <div class="grid grid-cols-2 gap-4 mb-6">
        ${Object.entries(themes).map(([key, theme]) => `
          <button onclick="applyTheme('${key}')" 
            class="p-4 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg group"
            style="background: ${theme.gradient}; background-size: 200% 200%; animation: gradient-shift 3s ease infinite;">
            <div class="bg-white bg-opacity-90 rounded-lg p-3 group-hover:bg-white transition-all duration-300">
              <div class="text-lg font-bold text-gray-800 mb-1 capitalize">${key} 🌟</div>
              <div class="flex justify-center space-x-1">
                <div class="w-3 h-3 rounded-full" style="background: ${theme.primary}"></div>
                <div class="w-3 h-3 rounded-full" style="background: ${theme.secondary}"></div>
                <div class="w-3 h-3 rounded-full" style="background: ${theme.accent}"></div>
              </div>
            </div>
          </button>
        `).join('')}
      </div>
      <div class="text-center">
        <button onclick="closeThemeSelector()" class="text-gray-500 hover:text-gray-700 font-medium">
          <i class="fas fa-times mr-2"></i>Close
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(themeMenu);

  // Close on background click
  themeMenu.addEventListener('click', (e) => {
    if (e.target === themeMenu) closeThemeSelector();
  });
}

function closeThemeSelector() {
  const themeMenu = document.getElementById('themeMenu');
  if (themeMenu) {
    themeMenu.style.opacity = '0';
    themeMenu.style.transform = 'scale(0.9)';
    setTimeout(() => themeMenu.remove(), 300);
  }
}

function applyTheme(themeName) {
  if (isAnimating) return;
  isAnimating = true;

  const theme = themes[themeName];
  if (!theme) return;

  currentTheme = themeName;
  localStorage.setItem('theme', themeName);

  // Apply theme with smooth transitions
  document.body.style.transition = 'all 0.5s ease';
  document.body.style.background = theme.gradient;
  document.body.style.animation = 'gradient-shift 15s ease infinite';

  // Update theme icon
  const themeToggle = document.getElementById('themeToggle');
  const icon = themeToggle.querySelector('i');

  // Close theme selector if open
  closeThemeSelector();

  // Update all gradient elements
  document.querySelectorAll('.gradient-primary').forEach(el => {
    el.style.background = theme.primary;
  });

  document.querySelectorAll('.gradient-secondary').forEach(el => {
    el.style.background = theme.secondary;
  });

  document.querySelectorAll('.gradient-accent').forEach(el => {
    el.style.background = theme.accent;
  });

  // Update toast colors
  updateToastColors(theme);

  // Update theme toggle button
  const themeIcons = {
    'default': '🎨',
    'neon': '💜',
    'sunset': '🌅',
    'ocean': '🌊',
    'cyber': '⚡',
    'nature': '🌿'
  };

  icon.className = `fas fa-palette ${themeName === 'dark' ? 'text-yellow-400' : ''}`;

  // Add entrance animation
  document.body.classList.add('animate-fade-in');
  setTimeout(() => {
    document.body.classList.remove('animate-fade-in');
    isAnimating = false;
  }, 500);

  showToast(`Theme changed to ${themeName}! ✨`, 'success');
}

function updateToastColors(theme) {
  const toastStyle = document.createElement('style');
  toastStyle.id = 'toastThemeColors';
  toastStyle.textContent = `
    .toast-success {
      background: linear-gradient(135deg, ${theme.primary}, ${theme.secondary}) !important;
    }
  `;

  const existingStyle = document.getElementById('toastThemeColors');
  if (existingStyle) existingStyle.remove();
  document.head.appendChild(toastStyle);
}

// Enhanced Navigation Animations
function showSection(sectionName) {
  if (isAnimating) return;
  isAnimating = true;

  // Exit animation for current section
  const currentSections = document.querySelectorAll('.section:not(.hidden)');
  currentSections.forEach(section => {
    section.style.transition = 'all 0.3s ease';
    section.style.opacity = '0';
    section.style.transform = 'translateY(-20px)';
  });

  // Remove active class from nav links
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.classList.remove('text-indigo-600', 'font-bold', 'glass-effect', 'neon-pulse');
    link.classList.add('text-gray-500');
  });

  setTimeout(() => {
    // Hide all sections
    currentSections.forEach(section => {
      section.classList.add('hidden');
      section.classList.remove('animate-fade-in', 'animate-slide-up');
      section.style.opacity = '';
      section.style.transform = '';
    });

    // Show selected section with entrance animation
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
      targetSection.classList.remove('hidden');
      targetSection.classList.add('animate-fade-in');

      // Stagger animation for children
      const children = targetSection.querySelectorAll('.card-hover, .section h2, .section p, .grid > div');
      children.forEach((child, index) => {
        child.style.opacity = '0';
        child.style.transform = 'translateY(20px)';
        setTimeout(() => {
          child.style.transition = 'all 0.5s ease';
          child.style.opacity = '1';
          child.style.transform = 'translateY(0)';
        }, index * 100);
      });

      // Smooth scroll to top
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }

    // Update nav link with enhanced styling
    const navLink = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (navLink) {
      navLink.classList.remove('text-gray-500');
      navLink.classList.add('text-indigo-600', 'font-bold', 'glass-effect', 'neon-pulse');
    }

    // Load section data
    switch(sectionName) {
      case 'blogs':
        loadBlogs();
        break;
      case 'news':
        loadNews();
        break;
      case 'profile':
        loadProfile();
        break;
      case 'create':
        if (!currentUser) {
          showAuthModal('login');
          isAnimating = false;
          return;
        }
        break;
    }

    setTimeout(() => {
      isAnimating = false;
    }, 500);
  }, 300);
}

// Authentication functions
function checkAuthStatus() {
  const token = localStorage.getItem('token');
  if (token) {
    // Verify token with server
    fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (response.ok) {
        return response.json();
      } else {
        throw new Error('Invalid token');
      }
    })
    .then(user => {
      currentUser = user;
      showAuthenticatedUI(user);
    })
    .catch(() => {
      localStorage.removeItem('token');
      showUnauthenticatedUI();
    });
  } else {
    showUnauthenticatedUI();
  }
}

function showAuthenticatedUI(user) {
  document.getElementById('authButtons').classList.add('hidden');
  document.getElementById('userMenu').classList.remove('hidden');
  document.getElementById('userName').textContent = user.name;
  updateTimeBasedGreeting();
}

function showUnauthenticatedUI() {
  document.getElementById('authButtons').classList.remove('hidden');
  document.getElementById('userMenu').classList.add('hidden');
  currentUser = null;
}

function showAuthModal(mode) {
  const modal = document.getElementById('authModal');
  const title = document.getElementById('authTitle');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const switchBtn = document.getElementById('switchAuth');

  if (mode === 'login') {
    title.textContent = 'Welcome Back! 👋';
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    switchBtn.textContent = "New here? Join the fun! 🎉";
  } else {
    title.textContent = 'Join Our Community! 🚀';
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    switchBtn.textContent = 'Already part of the family? Sign in! 👋';
  }

  modal.classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('authModal').classList.add('hidden');
  document.getElementById('loginForm').reset();
  document.getElementById('registerForm').reset();
}

function switchAuthMode() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const title = document.getElementById('authTitle');
  const switchBtn = document.getElementById('switchAuth');

  if (loginForm.classList.contains('hidden')) {
    title.textContent = 'Welcome Back! 👋';
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    switchBtn.textContent = "New here? Join the fun! 🎉";
  } else {
    title.textContent = 'Join Our Community! 🚀';
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    switchBtn.textContent = 'Already part of the family? Sign in! 👋';
  }
}

async function login(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  showLoading('Checking your credentials... 🔐');

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      currentUser = data.user;
      showAuthenticatedUI(data.user);
      closeAuthModal();
      showToast(`Welcome back, ${data.user.name.split(' ')[0]}! We missed you! 🎉`, 'success');
      showSection('blogs');
    } else {
      if (response.status === 401) {
        showToast('Hmm, that email or password doesn\'t look right. Want to try again? 🤔', 'error');
      } else {
        showToast(data.message || 'Oops! Something went wrong. Let\'s give it another shot! 🔄', 'error');
      }
    }
  } catch (error) {
    showToast('Uh oh! Looks like the internet gremlins are at it again. Check your connection? 🌐', 'error');
  } finally {
    hideLoading();
  }
}

async function register(event) {
  event.preventDefault();
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;

  showLoading('Creating your awesome account... 🎨');

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      currentUser = data.user;
      showAuthenticatedUI(data.user);
      closeAuthModal();
      showToast(`Welcome to the family, ${name.split(' ')[0]}! Your writing adventure starts now! 🚀`, 'success');
      showSection('blogs');
    } else {
      if (response.status === 400 && data.message.includes('email')) {
        showToast('Looks like that email is already taken. Maybe you already have an account? 🤔', 'error');
      } else if (response.status === 400 && data.message.includes('password')) {
        showToast('Your password needs to be at least 6 characters. Make it strong! 💪', 'error');
      } else {
        showToast(data.message || 'Hmm, something didn\'t quite work. Let\'s try that again! 🔄', 'error');
      }
    }
  } catch (error) {
    showToast('Oops! The internet seems to be taking a nap. Check your connection? 😴', 'error');
  } finally {
    hideLoading();
  }
}

function logout() {
  localStorage.removeItem('token');
  currentUser = null;
  showUnauthenticatedUI();
  showSection('home');
    showToast('See you soon! Don\'t be a stranger - come back and share more stories! 👋', 'success');
}

// Navigation functions
function showSection(sectionName) {
  // Hide all sections
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => {
    section.classList.add('hidden');
    section.classList.remove('animate-fade-in', 'animate-slide-up');
  });

  // Remove active class from nav links
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.classList.remove('text-indigo-600', 'font-bold', 'glass-effect');
    link.classList.add('text-gray-500');
  });

  // Show selected section
  const targetSection = document.getElementById(sectionName + 'Section');
  if (targetSection) {
    targetSection.classList.remove('hidden');
    targetSection.classList.add('animate-fade-in');
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update nav link
  const navLink = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
  if (navLink) {
    navLink.classList.remove('text-gray-500');
    navLink.classList.add('text-indigo-600', 'font-bold', 'glass-effect');
  }

  // Load section data
  switch(sectionName) {
    case 'blogs':
      loadBlogs();
      break;
    case 'news':
      loadNews();
      break;
    case 'profile':
      loadProfile();
      break;
    case 'create':
      if (!currentUser) {
        showAuthModal('login');
        return;
      }
      break;
  }
}

// Blog functions
async function addBlog(event) {
  event.preventDefault();

  if (!currentUser) {
    showAuthModal('login');
    return;
  }

  const title = document.getElementById('title').value.trim();
  const category = document.getElementById('category').value;
  const content = editor ? editor.getData() : document.getElementById('content').value.trim();

  if (!title || !content) {
    showToast('Hold on! We need both a title and some content to share your story! 📝', 'error');
    return;
  }

  const button = event.target.querySelector('button[type="submit"]');
  const originalText = button.innerHTML;
  button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Launching your story into the world...';
  button.disabled = true;

  const token = localStorage.getItem('token');

  try {
    const response = await fetch('/api/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, content, category })
    });

    const data = await response.json();

    if (response.ok) {
      document.getElementById('blogForm').reset();
      if (editor) editor.setData('');
      showToast('🎉 Your story is now live! The world can\'t wait to read it! 📖✨', 'success');
      showSection('blogs');
    } else {
      showToast(data.message || 'Oops! We couldn\'t publish your blog. Let\'s try that again! 🔄', 'error');
    }
  } catch (error) {
    showToast('Hmm, the internet seems a bit wobbly. Check your connection and try again? 🌐', 'error');
  } finally {
    button.innerHTML = originalText;
    button.disabled = false;
  }
}

async function loadBlogs(page = 1, search = '', category = '') {
  const blogContainer = document.getElementById('blogs');
  
  // Skeleton Loader with shimmer effect
  blogContainer.innerHTML = Array(6).fill(0).map(() => `
    <div class="bg-white rounded-xl shadow-lg p-6 shimmer">
      <div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
      <div class="h-4 bg-gray-200 rounded w-full mb-2"></div>
      <div class="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
      <div class="flex justify-between items-center mt-4">
        <div class="h-4 bg-gray-200 rounded w-1/4"></div>
        <div class="h-8 bg-indigo-100 rounded w-1/4"></div>
      </div>
    </div>
  `).join('');

  currentPage = page;
  currentSearch = search;
  currentCategory = category;

  try {
    let url = `/api/blogs?page=${page}&limit=9`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;

    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(url, { headers });
    const data = await response.json();

    if (response.ok) {
      renderBlogs(data.blogs || []);
      renderPagination(data.totalPages || 1, page);
    } else {
      blogContainer.innerHTML = '<div class="col-span-full text-center text-red-500"><i class="fas fa-exclamation-circle text-4xl mb-3"></i><p>Oops! We couldn\'t load the blogs. Mind refreshing the page? 🔄</p></div>';
    }
  } catch (error) {
    blogContainer.innerHTML = '<div class="col-span-full text-center text-red-500"><i class="fas fa-wifi text-4xl mb-3"></i><p>Hmm, looks like the internet is playing hide and seek. Check your connection? 🌐</p></div>';
  }
}

function renderBlogs(blogs) {
  const blogContainer = document.getElementById('blogs');

  if (blogs.length === 0) {
    blogContainer.innerHTML = '<div class="col-span-full text-center text-gray-500"><i class="fas fa-file-alt text-6xl mb-4"></i><p>Oops! No blogs match your search. Why not be the first to write about this topic? 📝</p></div>';
    blogContainer.innerHTML = '<div class="col-span-full text-center text-gray-500"><i class="fas fa-file-alt text-6xl mb-4"></i><p>No blogs found. Be the first to write one!</p></div>';
    return;
  }

  blogContainer.innerHTML = blogs.map((blog, index) => `
    <div class="bg-white rounded-xl shadow-lg overflow-hidden card-hover fade-in hover-lift neon-glow" 
         style="animation-delay: ${index * 0.1}s">
      <div class="p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex-1">
            <h3 class="text-xl font-bold text-gray-900 mb-2 line-clamp-2 hover:text-indigo-600 transition-colors duration-300">
              ${blog.title}
            </h3>
            ${blog.category ? `
              <span class="inline-block bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs px-3 py-1 rounded-full hover:scale-105 transition-transform duration-200 cursor-pointer">
                ${blog.category} ✨
              </span>
            ` : ''}
          </div>
          ${currentUser && blog.author && currentUser.id === blog.author._id ? `
            <div class="flex space-x-2 ml-4">
              <button onclick="editBlog('${blog._id}')" class="text-gray-400 hover:text-indigo-600 transition-all duration-200 hover:scale-110" title="Edit">
                <i class="fas fa-edit"></i>
              </button>
              <button onclick="deleteBlog('${blog._id}')" class="text-gray-400 hover:text-red-600 transition-all duration-200 hover:scale-110" title="Delete">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          ` : ''}
        </div>
        <div class="text-gray-600 mb-4 line-clamp-3" style="max-height: 4.5rem; overflow: hidden;">
          ${blog.content.replace(/<[^>]*>/g, '').substring(0, 150)}${blog.content.replace(/<[^>]*>/g, '').length > 150 ? '...' : ''}
        </div>
        <div class="flex items-center justify-between text-sm text-gray-500">
          <div class="flex items-center space-x-4">
            <span class="hover:text-indigo-600 transition-colors duration-200">
              <i class="fas fa-user mr-1"></i>${blog.author ? blog.author.name : 'Anonymous'}
            </span>
            <span class="hover:text-indigo-600 transition-colors duration-200">
              <i class="fas fa-calendar mr-1"></i>${new Date(blog.createdAt).toLocaleDateString()}
            </span>
          </div>
          <button onclick="viewBlog('${blog._id}')" 
            class="text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1 group-hover:translate-x-1 transition-all duration-200">
            <span>Read More</span>
            <i class="fas fa-arrow-right ml-1 animate-bounce-hover"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderPagination(totalPages, currentPage) {
  const paginationContainer = document.getElementById('pagination');

  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }

  let paginationHTML = '<div class="flex space-x-2">';

  // Previous button
  if (currentPage > 1) {
    paginationHTML += `<button onclick="loadBlogs(${currentPage - 1}, '${currentSearch}', '${currentCategory}')" class="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Previous</button>`;
  }

  // Page numbers
  for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
    const activeClass = i === currentPage ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-gray-50';
    paginationHTML += `<button onclick="loadBlogs(${i}, '${currentSearch}', '${currentCategory}')" class="px-4 py-2 border border-gray-300 rounded-lg ${activeClass}">${i}</button>`;
  }

  // Next button
  if (currentPage < totalPages) {
    paginationHTML += `<button onclick="loadBlogs(${currentPage + 1}, '${currentSearch}', '${currentCategory}')" class="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Next</button>`;
  }

  paginationHTML += '</div>';
  paginationContainer.innerHTML = paginationHTML;
}

async function deleteBlog(blogId) {
  if (!confirm('Are you sure you want to delete this blog?')) return;

  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`/api/blogs/${blogId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
    showToast('Blog removed! Sometimes we need to let go to make room for new stories.', 'success');
      loadBlogs(currentPage, currentSearch, currentCategory);
    } else {
      const data = await response.json();
      showToast(data.message || 'Failed to delete blog', 'error');
    }
  } catch (error) {
    showToast('Network error. Please try again.', 'error');
  }
}

function viewBlog(blogId) {
  // For now, just show a simple alert. In a full implementation, this would open a detailed view
    showToast('Full blog view is on its way! For now, enjoy the preview and imagine the magic within! ✨', 'info');
}

function editBlog(blogId) {
  // For now, just show a simple alert. In a full implementation, this would populate the form
  showToast('Edit functionality coming soon!', 'info');
}

// Search and filter functions
function handleSearch(event) {
  const searchTerm = event.target.value;
  loadBlogs(1, searchTerm, currentCategory);
}

function handleCategoryFilter(event) {
  const category = event.target.value;
  loadBlogs(1, currentSearch, category);
}

// Utility functions
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Array of human-like loading messages
const loadingMessages = [
  'Hang tight! Magic is happening... ✨',
  'Just a moment while we work our magic... 🎩',
  'Almost there! Good things take time... ⏳',
  'Brewing something awesome for you... ☕',
  'Loading your awesomeness... 🚀',
  'Gathering the pixels... 🎨',
  'Waking up the servers... 💤',
  'Sprinkling some digital fairy dust... 🧚'
];

let currentLoadingMessageIndex = 0;

function showLoading(customMessage = null) {
  const spinner = document.getElementById('loadingSpinner');
  const messageElement = spinner.querySelector('span');
  
  if (customMessage) {
    messageElement.textContent = customMessage;
  } else {
    messageElement.textContent = loadingMessages[currentLoadingMessageIndex];
    currentLoadingMessageIndex = (currentLoadingMessageIndex + 1) % loadingMessages.length;
  }
  
  spinner.classList.remove('hidden');
}

function hideLoading() {
  document.getElementById('loadingSpinner').classList.add('hidden');
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');

  toastMessage.textContent = message;
  toast.className = `fixed bottom-4 right-4 text-white px-8 py-4 rounded-xl shadow-2xl z-50`;

  // Enhanced toast styling with animations
  const toastStyles = {
    'success': ['bg-gradient-to-r', 'from-green-500', 'to-teal-500', 'animate-bounce-hover', 'neon-pulse'],
    'error': ['bg-gradient-to-r', 'from-red-500', 'to-pink-500', 'animate-shake-hover'],
    'info': ['bg-gradient-to-r', 'from-blue-500', 'to-indigo-500', 'animate-pulse-slow'],
    'warning': ['bg-gradient-to-r', 'from-yellow-500', 'to-orange-500', 'animate-pulse']
  };

  const icons = {
    'success': '✅',
    'error': '❌',
    'info': '💡',
    'warning': '⚠️'
  };

  const classesToAdd = toastStyles[type] || toastStyles.info;
  classesToAdd.forEach(cls => toast.classList.add(cls));

  toast.innerHTML = `
    <div class="flex items-center space-x-3">
      <span class="text-xl animate-bounce-hover">${icons[type]}</span>
      <span class="font-medium">${message}</span>
      <button onclick="hideToast()" class="ml-4 text-white hover:text-gray-200 transition-colors">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;

  toast.classList.remove('hidden');
  toast.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
  toast.style.transform = 'translateX(0) scale(1)';

  // Auto hide with animation
  setTimeout(() => {
    hideToast();
  }, 4000);
}

function hideToast() {
  const toast = document.getElementById('toast');
  toast.style.transform = 'translateX(120%) scale(0.8)';
  setTimeout(() => {
    toast.classList.add('hidden');
    toast.style.transform = '';
  }, 400);
}

async function loadProfile() {
  if (!currentUser) {
    showSection('home');
    return;
  }

  const profileContent = document.getElementById('profileContent');
  profileContent.innerHTML = '<div class="text-center"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div><p class="mt-2 text-gray-600">✨ Preparing your creative dashboard...</p></div>';

  const token = localStorage.getItem('token');

  try {
    const response = await fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const user = await response.json();
      const avatarUrl = user.avatar || null;
      const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
      
      profileContent.innerHTML = `
        <div class="text-center mb-8">
          <div class="relative inline-block">
            <div class="w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden shadow-lg ring-4 ring-indigo-100 transition-all duration-300 hover:ring-indigo-300" id="avatarContainer">
              ${avatarUrl ?
                `<img src="${avatarUrl}" alt="${user.name}" class="w-full h-full object-cover">` :
                `<div class="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <span class="text-4xl font-bold text-white">${initials}</span>
                </div>`
              }
            </div>
            <label for="avatarUpload" class="absolute bottom-2 right-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-3 cursor-pointer shadow-lg transition-all duration-200 transform hover:scale-110 group">
              <i class="fas fa-camera text-sm"></i>
              <span class="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Update your photo! 📸
              </span>
            </label>
            <input type="file" id="avatarUpload" accept="image/*" class="hidden" onchange="handleAvatarUpload(event)">
          </div>
          <h3 class="text-3xl font-bold text-gray-900 mb-2">${user.name}</h3>
          <p class="text-gray-600 mb-4">${user.email}</p>
          <div class="inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-full">
            <i class="fas fa-calendar-alt text-indigo-600 mr-2"></i>
            <span class="text-sm text-gray-700">Member since ${new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div class="bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 rounded-2xl text-center transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
            <div class="text-3xl font-bold text-indigo-600 mb-2">0</div>
            <div class="text-gray-700 font-medium">Stories Shared</div>
            <p class="text-xs text-gray-500 mt-1">Your published blogs</p>
          </div>
          <div class="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl text-center transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
            <div class="text-3xl font-bold text-green-600 mb-2">0</div>
            <div class="text-gray-700 font-medium">Hearts Touched</div>
            <p class="text-xs text-gray-500 mt-1">Total views on your work</p>
          </div>
          <div class="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl text-center transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
            <div class="text-3xl font-bold text-purple-600 mb-2">0</div>
            <div class="text-gray-700 font-medium">Fellow Writers</div>
            <p class="text-xs text-gray-500 mt-1">Your followers</p>
          </div>
        </div>
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white text-center">
          <i class="fas fa-lightbulb text-3xl mb-3 animate-pulse"></i>
          <h4 class="text-xl font-bold mb-2">Ready to inspire the world?</h4>
          <p class="mb-4 opacity-90">Your next amazing story is just a click away!</p>
          <button onclick="showSection('create')" class="bg-white text-indigo-600 px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition-all duration-200 transform hover:scale-105">
            <i class="fas fa-pen-fancy mr-2"></i>Start Writing Now
          </button>
        </div>
      `;
    } else {
      profileContent.innerHTML = '<div class="text-center text-red-500">😕 Oops! We couldn\'t load your profile. Mind giving it another try?</div>';
    }
  } catch (error) {
    profileContent.innerHTML = '<div class="text-center text-red-500">🌐 Hmm, seems like the internet is playing hide and seek. Check your connection?</div>';
  }
}

// Handle avatar upload
function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    showToast('Oops! That doesn\'t look like an image. Try a JPG, PNG, or GIF! 🖼️', 'error');
    return;
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    showToast('Whoa! That image is a bit too large. Let\'s keep it under 5MB, shall we? 📦', 'error');
    return;
  }

  // Show preview
  const reader = new FileReader();
  reader.onload = function(e) {
    const avatarContainer = document.getElementById('avatarContainer');
    avatarContainer.innerHTML = `<img src="${e.target.result}" alt="Avatar Preview" class="w-full h-full object-cover">`;
    showToast('Looking good! 😍 (Note: Avatar upload to server coming soon!)', 'info');
  };
  reader.readAsDataURL(file);
}

// News functions
async function loadNews() {
  const newsGrid = document.getElementById('newsGrid');
  
  // Skeleton Loader for news with shimmer
  newsGrid.innerHTML = Array(6).fill(0).map(() => `
    <div class="bg-white rounded-xl shadow-lg overflow-hidden shimmer">
      <div class="h-48 bg-gray-200"></div>
      <div class="p-6">
        <div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div class="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div class="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
      </div>
    </div>
  `).join('');

  try {
    const response = await fetch('/api/v1/news/top');
    const data = await response.json();

    if (response.ok) {
      renderNews(data.articles || []);
    } else {
      newsGrid.innerHTML = `<div class="col-span-full text-center text-red-500"><i class="fas fa-newspaper text-4xl mb-3"></i><p>${data.message || 'Couldn\'t fetch the latest news. Let\'s try refreshing! 📰'}</p></div>`;
    }
  } catch (error) {
    newsGrid.innerHTML = '<div class="col-span-full text-center text-red-500"><i class="fas fa-wifi text-4xl mb-3"></i><p>The news feed is taking a coffee break. Check your internet? ☕</p></div>';
  }
}

async function searchNews(query) {
  if (!query.trim()) return loadNews();
  
  const newsGrid = document.getElementById('newsGrid');
  showLoading('Searching the news universe... 🔍');

  try {
    const response = await fetch(`/api/v1/news/search?q=${encodeURIComponent(query)}`);
    const data = await response.json();

    if (response.ok) {
      renderNews(data.articles || []);
    } else {
      showToast(data.message || 'Hmm, couldn\'t find news on that topic. Try something else? 🤔', 'error');
    }
  } catch (error) {
    showToast('The search gremlins are causing trouble. Try again? 👾', 'error');
  } finally {
    hideLoading();
  }
}

function renderNews(articles) {
  const newsGrid = document.getElementById('newsGrid');

  if (articles.length === 0) {
    newsGrid.innerHTML = '<div class="col-span-full text-center text-gray-500"><i class="fas fa-search text-6xl mb-4 opacity-50"></i><p class="text-lg">No news found for this topic. Try a different search! 🔍</p></div>';
    return;
  }

  newsGrid.innerHTML = articles.map(article => `
    <div class="bg-white rounded-xl shadow-lg overflow-hidden card-hover animate-fade-in flex flex-col">
      ${article.urlToImage ? `
        <div class="h-48 overflow-hidden">
          <img src="${article.urlToImage}" alt="${article.title}" class="w-full h-full object-cover transition-transform duration-500 hover:scale-110" onerror="this.style.display='none'">
        </div>
      ` : ''}
      <div class="p-6 flex-1 flex flex-col">
        <div class="flex-1">
          <div class="flex items-center text-xs text-indigo-600 font-semibold mb-2">
            <span>${article.source.name}</span>
            <span class="mx-2">•</span>
            <span>${new Date(article.publishedAt).toLocaleDateString()}</span>
          </div>
          <h3 class="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-indigo-600 transition-colors">
            <a href="${article.url}" target="_blank">${article.title}</a>
          </h3>
          <p class="text-gray-600 text-sm mb-4 line-clamp-3">
            ${article.description || 'No description available for this article.'}
          </p>
        </div>
        <div class="mt-auto">
          <a href="${article.url}" target="_blank" class="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-medium text-sm group">
            Read Full Article 
            <i class="fas fa-external-link-alt ml-2 text-xs transition-transform group-hover:translate-x-1"></i>
          </a>
        </div>
      </div>
    </div>
  `).join('');
}
