document.addEventListener('DOMContentLoaded', () => {
    const apiUrl = 'https://www.jma.go.jp/bosai/forecast/data/forecast/130000.json';
    const weatherIcon = document.getElementById('weather-icon');
    const weatherInfoDiv = document.getElementById('weather-info');
    const hourlyForecastDiv = document.getElementById('hourly-forecast');

    fetch(apiUrl)
        .then(response => response.json())
        .then(data => {
            const areaInfo = data[0].timeSeries[0].areas.find(area => area.area.name === '東京地方');

            if (areaInfo) {
                const tomorrowWeather = areaInfo.weathers[1]; // 翌日の天気を取得

                // メインの時系列予報を表示
                displayHourlyForecastForTomorrow(tomorrowWeather);

                // サブの詳細予報を表示
                const weatherSections = segmentWeatherText(tomorrowWeather);
                let weatherHtml = '';
                weatherSections.forEach(section => {
                    const primaryWeather = getPrimaryWeather(section);
                    const icon = updateWeatherIcon(primaryWeather);
                    weatherHtml += `<p>${icon} ${section}</p>`;
                });
                weatherInfoDiv.innerHTML = weatherHtml;

                // 全体の天気を判断して雨アニメーションを適用
                const overallPrimaryWeather = getPrimaryWeather(tomorrowWeather);
                if (overallPrimaryWeather === '雨') {
                    document.body.classList.add('rainy');
                    createRaindrops();
                }

            } else {
                weatherInfoDiv.innerHTML = '<p>八王子の天気情報が見つかりませんでした。</p>';
            }
        })
        .catch(error => {
            console.error('天気情報の取得に失敗しました:', error);
            weatherInfoDiv.innerHTML = '<p>天気情報の取得に失敗しました。</p>';
        });

    function getPrimaryWeather(weatherString) {
        const weatherKeywords = {
            '晴れ': (weatherString.match(/晴れ/g) || []).length,
            'くもり': (weatherString.match(/くもり/g) || []).length,
            '雨': (weatherString.match(/雨/g) || []).length,
            '雪': (weatherString.match(/雪/g) || []).length,
        };

        let primaryWeather = '不明';
        let maxCount = 0;

        for (const weather in weatherKeywords) {
            if (weatherKeywords[weather] > maxCount) {
                maxCount = weatherKeywords[weather];
                primaryWeather = weather;
            }
        }
        if (maxCount === 0) {
            return '不明';
        }
        return primaryWeather;
    }

    function updateWeatherIcon(weather) {
        switch (weather) {
            case '晴れ':
                return '☀️';
            case 'くもり':
                return '☁️';
            case '雨':
                return '🌧️';
            case '雪':
                return '❄️';
            default:
                return '❓';
        }
    }
    
    function displayHourlyForecastForTomorrow(weatherString) {
        const forecastData = {
            '朝': getPrimaryWeather(weatherString),
            '昼': getPrimaryWeather(weatherString),
            '夜': getPrimaryWeather(weatherString)
        };

        const timeKeywords = {
            '朝': /朝/,
            '昼': /昼/,
            '夕方': /夕方/,
            '夜': /夜/
        };

        let sections = weatherString.split(/(?=朝|昼|夕方|夜)/);
        if (sections.length > 1) {
            forecastData['朝'] = getPrimaryWeather(sections.find(s => timeKeywords['朝'].test(s)) || weatherString);
            forecastData['昼'] = getPrimaryWeather(sections.find(s => timeKeywords['昼'].test(s)) || forecastData['朝']);
            forecastData['夜'] = getPrimaryWeather(sections.find(s => timeKeywords['夜'].test(s) || timeKeywords['夕方'].test(s)) || forecastData['昼']);
        }

        let hourlyHtml = '';
        for (const period in forecastData) {
            const weather = forecastData[period];
            const icon = updateWeatherIcon(weather);
            hourlyHtml += `
                <div class="forecast-item">
                    <p>${period}</p>
                    <p style="font-size: 2em;">${icon}</p>
                    <p>${weather}</p>
                </div>
            `;
        }
        hourlyForecastDiv.innerHTML = hourlyHtml;
    }

    function segmentWeatherText(weatherString) {
        const segments = weatherString.split(/(時々|のち|所により)/);
        const result = [];
        for (let i = 0; i < segments.length; i += 2) {
            let segment = segments[i].trim();
            if (segments[i + 1]) {
                segment += ` ${segments[i + 1].trim()}`;
            }
            if (segment) {
                result.push(segment);
            }
        }
        return result;
    }

    function createRaindrops() {
        for (let i = 0; i < 100; i++) {
            const drop = document.createElement('div');
            drop.classList.add('raindrop');
            drop.style.left = `${Math.random() * 100}vw`;
            drop.style.animationDuration = `${Math.random() * 0.5 + 0.5}s`;
            drop.style.animationDelay = `${Math.random() * 5}s`;
            document.body.appendChild(drop);
        }
    }
});
