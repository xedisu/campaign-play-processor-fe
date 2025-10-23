import React, {useEffect, useState} from 'react';
import axios from 'axios';
import {Bar} from "react-chartjs-2";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

function simulateEvent() {
    const now = new Date();
    const randomOffset = Math.floor(Math.random() * 60 * 60 * 1000)  // offset random in 1h
    const randomTimestamp = new Date(now.getTime() - randomOffset).toISOString();

    axios.post('http://catalin-m-d.eu-north-1.elasticbeanstalk.com/events', {
        screen_id: "screen-" + generateShortId(),
        campaign_id: "cmp-2025-" + generateShortId(),
        timestamp: randomTimestamp
    })
}

function generateShortId() {
    return Math.floor(Math.random() * 100).toString();
}

function toggleProcessing() {
    axios.post('http://catalin-m-d.eu-north-1.elasticbeanstalk.com/toggle-processing')
}

function App() {
    const [campaigns, setCampaigns] = useState([]);

    const getCampaigns = () => {
        axios.get('http://catalin-m-d.eu-north-1.elasticbeanstalk.com/campaigns')
            .then(response => setCampaigns(response.data))
            .catch(error => console.error('Error getting campaigns:', error));
    }
    useEffect(() => {
        getCampaigns();

        const interval = setInterval(() => {
            getCampaigns();
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const labels = Object.keys(campaigns);
    const values = Object.values(campaigns);

    const chartData = {
        labels,
        datasets: [{
            label: 'Campaign Plays',
            data: values,
            backgroundColor: 'rgba(75, 192, 192, 0.6)',
            borderColor: 'rgba(75, 191, 192, 1)',
            borderWidth: 1,
            categoryPercentage: 0.6

        }]
    };

    const chartOptions = {
        indexAxis: 'y' as const,
        responsive: true,
        plugins: {
            title: {
                display: true,
                text: 'Campaign Play Count'
            },
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                beginAtZero: true,
                ticks: {
                    precision: 0
                }
            },
            y: {
                ticks: {
                    padding: 15,
                    font: {
                        size: 14
                    }
                }
            }
        }
    };

    return (
        <div style={{padding: '2rem', fontFamily: 'Arial, sans-serif'}}>
            <h1>📊 Campaign Stats</h1>
            <div style={{display: 'flex', gap: '50px'}}>
                <button onClick={simulateEvent}>Simulate Play Event</button>
                <button onClick={toggleProcessing}>Toggle Processing</button>
            </div>
            {campaigns.length === 0 ? (
                <p>No campaigns found.</p>
            ) : (
                <Bar data={chartData} options={chartOptions} />
            )}
        </div>
    );

}

export default App;
