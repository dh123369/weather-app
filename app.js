const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMsg = document.getElementById('errorMsg');
const weatherContent = document.getElementById('weatherContent');

// Weather description -> { emoji, zh } mapping
const weatherMap = {
    'Sunny': { emoji: '☀️', zh: '晴天' },
    'Clear': { emoji: '🌙', zh: '晴朗' },
    'Partly cloudy': { emoji: '⛅', zh: '多云' },
    'Partly Cloudy': { emoji: '⛅', zh: '多云' },
    'Cloudy': { emoji: '☁️', zh: '阴天' },
    'Overcast': { emoji: '☁️', zh: '阴天' },
    'Mist': { emoji: '🌫', zh: '薄雾' },
    'Fog': { emoji: '🌫', zh: '雾' },
    'Freezing fog': { emoji: '🌫', zh: '冻雾' },
    'Patchy rain possible': { emoji: '🌦', zh: '可能有零星小雨' },
    'Patchy rain nearby': { emoji: '🌦', zh: '附近有零星小雨' },
    'Light rain': { emoji: '🌧', zh: '小雨' },
    'Light rain shower': { emoji: '🌧', zh: '小阵雨' },
    'Light drizzle': { emoji: '🌦', zh: '毛毛雨' },
    'Moderate rain': { emoji: '🌧', zh: '中雨' },
    'Moderate rain at times': { emoji: '🌧', zh: '间歇中雨' },
    'Heavy rain': { emoji: '🌧', zh: '大雨' },
    'Heavy rain at times': { emoji: '🌧', zh: '间歇大雨' },
    'Torrential rain shower': { emoji: '🌧', zh: '暴雨' },
    'Patchy snow possible': { emoji: '🌨', zh: '可能有零星小雪' },
    'Light snow': { emoji: '🌨', zh: '小雪' },
    'Moderate snow': { emoji: '🌨', zh: '中雪' },
    'Heavy snow': { emoji: '❄️', zh: '大雪' },
    'Thundery outbreaks possible': { emoji: '⛈', zh: '可能有雷阵雨' },
    'Patchy light rain with thunder': { emoji: '⛈', zh: '雷阵雨' },
    'Moderate or heavy rain with thunder': { emoji: '⛈', zh: '雷暴大雨' },
    'Blowing snow': { emoji: '🌨', zh: '风吹雪' },
    'Blizzard': { emoji: '❄️', zh: '暴风雪' },
    'Patchy light drizzle': { emoji: '🌦', zh: '零星毛毛雨' },
    'Patchy light rain': { emoji: '🌦', zh: '零星小雨' },
    'Moderate or heavy rain shower': { emoji: '🌧', zh: '中到大阵雨' },
    'Patchy light snow': { emoji: '🌨', zh: '零星小雪' },
    'Patchy moderate snow': { emoji: '🌨', zh: '零星中雪' },
    'Moderate or heavy snow showers': { emoji: '❄️', zh: '中到大阵雪' },
    'Light freezing rain': { emoji: '🌧', zh: '冻小雨' },
    'Moderate or heavy freezing rain': { emoji: '🌧', zh: '冻雨' },
    'Light sleet': { emoji: '🌨', zh: '雨夹雪' },
    'Moderate or heavy sleet': { emoji: '🌨', zh: '大雨夹雪' },
    'Ice pellets': { emoji: '🌨', zh: '冰粒' },
    'Light showers of ice pellets': { emoji: '🌨', zh: '小冰粒阵雨' },
    'Moderate or heavy showers of ice pellets': { emoji: '🌨', zh: '大冰粒阵雨' },
    'Patchy freezing drizzle possible': { emoji: '🌦', zh: '可能有冻毛毛雨' },
    'Freezing drizzle': { emoji: '🌦', zh: '冻毛毛雨' },
    'Heavy freezing drizzle': { emoji: '🌧', zh: '大冻毛毛雨' },
};

function getWeatherInfo(desc) {
    for (const [key, info] of Object.entries(weatherMap)) {
        if (desc.toLowerCase().includes(key.toLowerCase())) return info;
    }
    return { emoji: '🌤', zh: desc };
}

function getWeatherEmoji(desc) {
    return getWeatherInfo(desc).emoji;
}

function getWeatherZh(desc) {
    return getWeatherInfo(desc).zh;
}

function showLoading() {
    loading.classList.remove('hidden');
    error.classList.add('hidden');
    weatherContent.classList.add('hidden');
}

function showError(msg) {
    loading.classList.add('hidden');
    error.classList.remove('hidden');
    weatherContent.classList.add('hidden');
    errorMsg.textContent = msg;
}

function showWeather() {
    loading.classList.add('hidden');
    error.classList.add('hidden');
    weatherContent.classList.remove('hidden');
}

// Fetch weather from wttr.in (free, no API key, supports Chinese cities)
async function fetchWeather(city) {
    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1&lang=zh`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('天气数据获取失败，请检查城市名称');
    return resp.json();
}

// Get Chinese weather description
function getDesc(item) {
    const engDesc = item.weatherDesc[0].value;
    return getWeatherZh(engDesc);
}

// Render current weather
function renderCurrent(data) {
    const cur = data.current_condition[0];
    const area = data.nearest_area[0];
    const cityName = area.areaName[0].value;
    const region = area.region[0].value;
    const country = area.country[0].value;

    const locationText = region && region !== cityName
        ? `${cityName}, ${region}, ${country}`
        : `${cityName}, ${country}`;

    document.getElementById('cityName').textContent = locationText;
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('zh-CN', {
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
    });

    const desc = getDesc(cur);
    document.getElementById('currentTemp').textContent = cur.temp_C + '°';
    document.getElementById('weatherDesc').textContent = desc;
    document.getElementById('weatherIcon').textContent = getWeatherInfo(cur.weatherDesc[0].value).emoji;
    document.getElementById('feelsLike').textContent = cur.FeelsLikeC + '°C';
    document.getElementById('humidity').textContent = cur.humidity + '%';
    document.getElementById('windSpeed').textContent = cur.windspeedKmph + ' km/h';
    document.getElementById('pressure').textContent = cur.pressure + ' hPa';
}

// Render forecast (wttr.in provides 3 days)
function renderForecast(data) {
    const list = document.getElementById('forecastList');
    list.innerHTML = '';
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

    // Update section title
    document.querySelector('.forecast h3').textContent = '未来 3 天预报';

    data.weather.forEach((day, i) => {
        const date = new Date(day.date + 'T00:00:00');
        const noon = day.hourly.find(h => h.time === '1200') || day.hourly[4] || day.hourly[0];
        const desc = getDesc(noon);
        const emoji = getWeatherInfo(noon.weatherDesc[0].value).emoji;
        const rain = noon.precipMM;

        const item = document.createElement('div');
        item.className = 'forecast-item';
        item.innerHTML = `
            <div class="day">${i === 0 ? '今天' : weekDays[date.getDay()]}</div>
            <div class="icon">${emoji}</div>
            <div class="desc-text">${desc}</div>
            <div class="temps">
                <span class="high">${day.maxtempC}°</span>
                <span class="low">${day.mintempC}°</span>
            </div>
            <div class="rain-info">🌧 ${rain}mm</div>
        `;
        list.appendChild(item);
    });
}

// Main search function
async function searchWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        showError('请输入城市名称');
        return;
    }

    showLoading();

    try {
        const data = await fetchWeather(city);
        renderCurrent(data);
        renderForecast(data);
        showWeather();
    } catch (err) {
        showError(err.message || '获取天气数据失败，请稍后重试');
    }
}

// Event listeners
searchBtn.addEventListener('click', searchWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchWeather();
});

// Default: load Huaihua weather
cityInput.value = '怀化';
searchWeather();
