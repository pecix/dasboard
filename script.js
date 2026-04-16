document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initClock();
    initCalendar();
    fetchWeather();
    initToDo();
    fetchNews();
    renderStockWidget();
});

// --- THEME TOGGLE ---
function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const htmlEl = document.documentElement;

    // Check saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlEl.setAttribute('data-bs-theme', savedTheme);
    updateThemeIcon(savedTheme);

    toggleBtn.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-bs-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        htmlEl.setAttribute('data-bs-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
        renderStockWidget();
    });

    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            themeIcon.className = 'bi bi-sun-fill text-warning';
        } else {
            themeIcon.className = 'bi bi-moon-stars-fill text-body';
        }
    }
}

// --- CLOCK ---
function initClock() {
    const timeEl = document.getElementById('clockTime');
    const dateEl = document.getElementById('clockDate');
    
    const updateTime = () => {
        const now = new Date();
        timeEl.textContent = now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
        
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = now.toLocaleDateString('pl-PL', options);
    };
    
    updateTime();
    setInterval(updateTime, 1000);
}

// --- CALENDAR ---
let currentCalDate = new Date();
function initCalendar() {
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    
    prevBtn.addEventListener('click', () => {
        currentCalDate.setMonth(currentCalDate.getMonth() - 1);
        renderCalendar();
    });
    
    nextBtn.addEventListener('click', () => {
        currentCalDate.setMonth(currentCalDate.getMonth() + 1);
        renderCalendar();
    });

    renderCalendar();
}

function renderCalendar() {
    const daysContainer = document.getElementById('calendarDays');
    const titleEl = document.getElementById('calendarMonthYear');
    
    const year = currentCalDate.getFullYear();
    const month = currentCalDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    titleEl.textContent = firstDay.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
    
    let startingDay = firstDay.getDay(); // Sunday is 0, Monday is 1
    if (startingDay === 0) startingDay = 7; // Adjust for Monday start
    startingDay -= 1; // 0-indexed offset

    daysContainer.innerHTML = '';
    
    // Empty prefix cells
    for (let i = 0; i < startingDay; i++) {
        const d = document.createElement('div');
        d.className = 'cal-day empty';
        if (i === 5) d.classList.add('cal-saturday');
        else if (i === 6) d.classList.add('cal-weekend');
        daysContainer.appendChild(d);
    }
    
    const today = new Date();
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
        const d = document.createElement('div');
        d.className = 'cal-day';
        
        let gridPos = (startingDay + i - 1) % 7;
        if (gridPos === 5) d.classList.add('cal-saturday');
        else if (gridPos === 6) d.classList.add('cal-weekend');

        d.textContent = i;
        
        if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
            d.classList.add('cal-today');
        }
        
        daysContainer.appendChild(d);
    }
}

// --- WEATHER ---
async function fetchWeather() {
    const API_KEY = 'e34c13e4b741f62e08ee070092d966a5';
    const CITY = 'Warsaw,PL';
    const tempEl = document.getElementById('weatherTemp');
    const descEl = document.getElementById('weatherDesc');
    const humEl = document.getElementById('weatherHum');
    const iconEl = document.getElementById('weatherIcon');

    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY}&units=metric&lang=pl&appid=${API_KEY}`);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();
        
        tempEl.textContent = `${Math.round(data.main.temp)}°`;
        descEl.textContent = data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1);
        humEl.textContent = data.main.humidity;
        
        // Map OpenWeather icon code to Bootstrap Icon
        const iconCode = data.weather[0].icon;
        iconEl.className = `weather-icon display-2 ` + mapWeatherIcon(iconCode);

    } catch (e) {
        console.error(e);
        descEl.textContent = 'Błąd wczytywania';
    }
}

function mapWeatherIcon(code) {
    const map = {
        '01d': 'bi-sun-fill text-warning', '01n': 'bi-moon-stars-fill text-light',
        '02d': 'bi-cloud-sun-fill text-warning', '02n': 'bi-cloud-moon-fill text-light',
        '03d': 'bi-cloud-fill text-white', '03n': 'bi-cloud-fill text-secondary',
        '04d': 'bi-clouds-fill text-white', '04n': 'bi-clouds-fill text-secondary',
        '09d': 'bi-cloud-rain-fill text-info', '09n': 'bi-cloud-rain-fill text-info',
        '10d': 'bi-cloud-drizzle-fill text-info', '10n': 'bi-cloud-drizzle-fill text-info',
        '11d': 'bi-cloud-lightning-rain-fill text-warning', '11n': 'bi-cloud-lightning-rain-fill text-warning',
        '13d': 'bi-cloud-snow-fill text-white', '13n': 'bi-cloud-snow-fill text-white',
        '50d': 'bi-cloud-haze-fill text-secondary', '50n': 'bi-cloud-haze-fill text-secondary'
    };
    return map[code] || 'bi-cloud-fill text-white';
}

// --- NEWS (Google News Integraton via PHP) ---
async function fetchNews() {
    const newsList = document.getElementById('newsList');
    
    try {
        newsList.innerHTML = '<div class="text-center text-muted small py-3"><div class="spinner-border spinner-border-sm text-primary mb-2" role="status"></div><br>Łączenie z Google News...</div>';
        
        const res = await fetch('api.php?action=news');
        if (!res.ok) throw new Error('API error');
        
        const data = await res.json();
        
        if (data.error) {
            newsList.innerHTML = `<div class="text-center text-danger small">${data.error}</div>`;
            return;
        }

        newsList.innerHTML = data.map(news => `
            <a href="${news.link}" target="_blank" class="news-item">
                <div class="bg-danger bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style="width: 45px; height: 45px;">
                    <i class="bi bi-newspaper text-danger fs-4"></i>
                </div>
                <div class="flex-grow-1 overflow-hidden">
                    <h6 class="mb-1 text-body fw-bold text-truncate" title="${news.title}" style="font-size: 0.95rem;">${news.title}</h6>
                    <small class="text-muted"><i class="bi bi-clock me-1"></i>${news.time}</small>
                </div>
            </a>
        `).join('');

    } catch (e) {
        console.warn("Błąd PHP/RSS. Wyświetlam zaślepkę offline.");
        const mockNews = [
            { link: "#", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=100&q=80", title: "Sztuczna Inteligencja zyskuje nowe możliwości (Wersja Demo)", time: "1 godz. temu" },
            { link: "#", img: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=100&q=80", title: "Rekordowe wzrosty na wirtualnych giełdach (Wersja Demo)", time: "3 godz. temu" },
            { link: "#", img: "https://images.unsplash.com/photo-1530908295418-a12e326966ba?auto=format&fit=crop&w=100&q=80", title: "Prognoza pogody: słońce w całym panelu (Wersja Demo)", time: "4 godz. temu" }
        ];
        newsList.innerHTML = mockNews.map(news => `
            <a href="${news.link}" class="news-item" onclick="event.preventDefault()">
                <div class="bg-danger bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style="width: 45px; height: 45px;">
                    <i class="bi bi-newspaper text-danger fs-4"></i>
                </div>
                <div class="flex-grow-1 overflow-hidden">
                    <h6 class="mb-1 text-body fw-bold text-truncate" title="${news.title}" style="font-size: 0.95rem;">${news.title}</h6>
                    <small class="text-muted"><i class="bi bi-clock me-1"></i>${news.time}</small>
                </div>
            </a>
        `).join('');
    }
}


// --- TO-DO LIST (Connects to PHP backend) ---
// For now, if Backend is not yet fully configured, we simulate it. Or we just write fetch logic expecting api.php.
function initToDo() {
    const form = document.getElementById('todoForm');
    const list = document.getElementById('taskList');
    const countBadge = document.getElementById('taskCount');
    const input = document.getElementById('taskInput');

    // This will point to our local PHP script
    const API_URL = 'api.php';

    const renderTasks = (tasks) => {
        if(tasks.length === 0) {
            list.innerHTML = '<li class="list-group-item text-center text-muted border-0 py-3 bg-transparent">Brak zadań. Dodaj coś!</li>';
        } else {
            list.innerHTML = tasks.map(t => `
                <li class="list-group-item task-item d-flex justify-content-between align-items-center ${t.is_completed == 1 ? 'completed' : ''}">
                    <div class="d-flex align-items-center gap-2">
                        <input class="form-check-input mt-0 task-checkbox" type="checkbox" data-id="${t.id}" ${t.is_completed == 1 ? 'checked' : ''}>
                        <span class="fw-medium">${t.title}</span>
                    </div>
                    <button class="btn btn-sm btn-link text-danger p-0 task-delete" data-id="${t.id}">
                        <i class="bi bi-trash3-fill"></i>
                    </button>
                </li>
            `).join('');
        }
        countBadge.textContent = `${tasks.length} zadań`;
        
        // Attach event listeners to new elements
        document.querySelectorAll('.task-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => toggleTask(e.target.dataset.id, e.target.checked));
        });
        document.querySelectorAll('.task-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                deleteTask(id);
            });
        });
    };

    const loadTasks = async () => {
        try {
            const res = await fetch(API_URL);
            if (!res.ok) throw new Error('API error');
            const data = await res.json();
            renderTasks(data);
        } catch (e) {
            console.warn("Backend not yet connected, showing fallback.");
            // Fallback for visual testing if api.php fails/not configured
            renderTasks([
                {id: 1, title: 'Skonfigurować powiązanie z bazą MySQL', is_completed: 0},
                {id: 2, title: 'Sprawdzić design', is_completed: 1}
            ]);
        }
    };

    const addTask = async (title) => {
        try {
            const formData = new FormData();
            formData.append('action', 'add');
            formData.append('title', title);
            
            await fetch(API_URL, { method: 'POST', body: formData });
            input.value = '';
            loadTasks();
        } catch(e) {
            console.error(e);
        }
    };

    const toggleTask = async (id, isCompleted) => {
        try {
            const formData = new FormData();
            formData.append('action', 'toggle');
            formData.append('id', id);
            formData.append('is_completed', isCompleted ? 1 : 0);
            
            await fetch(API_URL, { method: 'POST', body: formData });
            loadTasks();
        } catch(e) {
            console.error(e);
        }
    };

    const deleteTask = async (id) => {
        try {
            const formData = new FormData();
            formData.append('action', 'delete');
            formData.append('id', id);
            
            await fetch(API_URL, { method: 'POST', body: formData });
            loadTasks();
        } catch(e) {
            console.error(e);
        }
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = input.value.trim();
        if(v) {
            addTask(v);
        }
    });

    // Initial load
    loadTasks();
}

// --- STOCK WIDGET ---
function renderStockWidget() {
    const container = document.getElementById('stockWidgetContainer');
    if (!container) return;
    
    // Clear previous widget
    container.innerHTML = '';
    
    const theme = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'dark' : 'light';
    
    const iframe = document.createElement('iframe');
    iframe.style.width = "100%";
    iframe.style.height = "440px";
    iframe.style.border = "none";
    
    const config = {
      "colorTheme": theme,
      "dateRange": "12M",
      "showChart": false,
      "locale": "pl",
      "largeChartUrl": "",
      "isTransparent": false,
      "showSymbolLogo": true,
      "showFloatingTooltip": true,
      "width": "100%",
      "height": "440",
      "tabs": [
        {
          "title": "US Tech",
          "symbols": [
            {"s": "NASDAQ:AAPL", "d": "Apple"},
            {"s": "NASDAQ:MSFT", "d": "Microsoft"},
            {"s": "NASDAQ:GOOGL", "d": "Alphabet"},
            {"s": "NASDAQ:AMZN", "d": "Amazon"},
            {"s": "NASDAQ:NVDA", "d": "Nvidia"},
            {"s": "NASDAQ:META", "d": "Meta"},
            {"s": "NASDAQ:TSLA", "d": "Tesla"}
          ],
          "originalTitle": "US Tech"
        }
      ]
    };

    // Korzystamy z srcdoc dla pełnego bezpieczeństwa ładowania skryptów oraz wyłączamy przezroczystość 'isTransparent: false', aby narzucić poprawne własne tło motywu TV.
    const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>body { margin: 0; padding: 0; overflow: hidden; background-color: ${theme === 'dark' ? '#131722' : '#ffffff'}; }</style>
      </head>
      <body>
        <div class="tradingview-widget-container" style="height:440px;width:100%">
          <div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div>
          <script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js" async>
          ${JSON.stringify(config)}
          </script>
        </div>
      </body>
    </html>`;
    
    iframe.srcdoc = htmlContent;
    container.appendChild(iframe);
}
