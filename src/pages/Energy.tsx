import { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ChartData {
  time: string;
  input: number;
  consumption: number;
}

export default function Energy() {
  const [isCharging, setIsCharging] = useState(false);
  const [battery, setBattery] = useState(0);
  const [cpu, setCpu] = useState(0);
  const [ram, setRam] = useState(0);

  const [dailyEnergy, setDailyEnergy] = useState(0);
  const [monthlyEnergy, setMonthlyEnergy] = useState(0);
  const [yearlyEnergy, setYearlyEnergy] = useState(0);

  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [totalInput, setTotalInput] = useState(0);
  const [totalConsumption, setTotalConsumption] = useState(0);
  const [efficiency, setEfficiency] = useState(0);

  const [advice, setAdvice] = useState('');
  const [history, setHistory] = useState<number[]>([]);
  const [alertShown, setAlertShown] = useState(false);

  // 🔋 REAL DATA
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!window.api) return;

      const batteryData = await window.api.getBattery();
      const load = await window.api.getSystemLoad();

      setBattery(batteryData?.percent || 0);
      setIsCharging(batteryData?.isCharging || false);
      setCpu(load?.cpu || 0);
      setRam(load?.ram || 0);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // ⚡ CALCULATION
  useEffect(() => {
    const interval = setInterval(() => {
      const cpuPower = (cpu / 100) * 65;
      const ramPower = (ram / 100) * 15;
      const consumption = cpuPower + ramPower;

      const hoursPerDay = 24;

      const daily = (consumption * hoursPerDay) / 1000;
      const monthly = daily * 30;
      const yearly = daily * 365;

      setDailyEnergy(Number(daily.toFixed(2)));
      setMonthlyEnergy(Number(monthly.toFixed(2)));
      setYearlyEnergy(Number(yearly.toFixed(2)));

      let input = isCharging ? 90 : 0;

      setTotalConsumption(Number(consumption.toFixed(1)));
      setTotalInput(input);
      setEfficiency(
        input ? Number(((consumption / input) * 100).toFixed(1)) : 0,
      );

      const time = new Date().toLocaleTimeString();

      setChartData((prev) =>
        [
          ...prev,
          {
            time,
            input,
            consumption: Number(consumption.toFixed(1)),
          },
        ].slice(-20),
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [cpu, ram, isCharging]);

  // 🚨 ALERT (no spam)
  useEffect(() => {
    if (cpu > 80 && !alertShown) {
      alert('⚠️ CPU juda yuqori!');
      setAlertShown(true);
    }

    if (cpu < 50) {
      setAlertShown(false);
    }
  }, [cpu]);

  // 📊 HISTORY
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory((prev) => [...prev.slice(-60), totalConsumption]);
    }, 1000);

    return () => clearInterval(interval);
  }, [totalConsumption]);

  // 🔮 PREDICTION (average)
  const getPrediction = () => {
    if (history.length < 5) return 0;
    return history.reduce((a, b) => a + b, 0) / history.length;
  };

  // 🤖 REAL AI (regression)
  const predictNext = () => {
    const n = history.length;
    if (n < 5) return 0;

    let sumX = 0,
      sumY = 0,
      sumXY = 0,
      sumXX = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += history[i];
      sumXY += i * history[i];
      sumXX += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

    const intercept = (sumY - slope * sumX) / n;

    return slope * (n + 5) + intercept;
  };

  // 📈 TREND
  const getTrend = () => {
    if (history.length < 10) return '⏳ analiz...';

    const last = history[history.length - 1];
    const prev = history[history.length - 5];

    if (last > prev) return '📈 oshyapti';
    if (last < prev) return '📉 kamayapti';
    return '➖ barqaror';
  };

  // 🤖 AI ADVICE
  useEffect(() => {
    let tips = [];

    if (cpu > 80) {
      tips.push('🧠 CPU yuqori — Chrome tablarini yop');
    }

    if (ram > 80) {
      tips.push('💾 RAM to‘lyapti — keraksiz app yop');
    }

    if (battery < 20 && !isCharging) {
      tips.push('🔋 Batareya kam — zaryadga ulang');
    }

    if (history.length > 10) {
      const trend = getTrend();
      if (trend.includes('📈')) {
        tips.push('⚡ Energiya sarfi oshyapti — fon jarayonlarni tekshir');
      }
    }

    if (tips.length === 0) {
      tips.push('✅ Tizim optimal ishlayapti');
    }

    setAdvice(tips.join(' | '));
  }, [cpu, ram, battery, history]);

  const getOptimizationScore = () => {
    let score = 100;

    if (cpu > 80) score -= 30;
    if (ram > 80) score -= 30;
    if (history.length > 10 && getTrend().includes('📈')) score -= 20;

    return score;
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-[#0f172a] to-[#020617] text-white">
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
        <Zap className="text-yellow-400" />
        Energiya boshqaruv paneli
      </h1>

      {/* STATUS */}
      <div
        className={`mb-6 px-4 py-2 rounded-xl w-fit 
        ${isCharging ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
      >
        {isCharging ? '🔌 Zaryadlanmoqda' : '❌ Zaryadlanmayapti'}
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white/5 p-4 rounded-2xl">⚡ {totalInput} W</div>

        <div className="bg-white/5 p-4 rounded-2xl">
          🔥 {totalConsumption} W
        </div>
        <div className="bg-white/5 p-4 rounded-2xl">📊 {efficiency}%</div>
        <div className="bg-white/5 p-4 rounded-2xl">🔋 {battery}%</div>
        <div className="bg-white/5 p-4 rounded-2xl">🧠 {cpu.toFixed(1)}%</div>
        <div className="bg-white/5 p-4 rounded-2xl">💾 {ram.toFixed(1)}%</div>
      </div>

      {/* CHART */}
      <div className="bg-white/5 p-4 rounded-2xl mb-6">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid stroke="#444" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Line
              dataKey="input"
              stroke="#22c55e"
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey="consumption"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ENERGY */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-blue-500/10 p-4 rounded-xl">
          📅 {dailyEnergy} kWh
        </div>
        <div className="bg-purple-500/10 p-4 rounded-xl">
          📆 {monthlyEnergy} kWh
        </div>
        <div className="bg-green-500/10 p-4 rounded-xl">
          📊 {yearlyEnergy} kWh
        </div>
      </div>

      {/* AI */}
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <div className="bg-cyan-500/10 p-4 rounded-xl">
          🤖 {advice}
          <div className="mt-4 text-green-400">
            ⚡ Energiya samaradorligi reytingi: {getOptimizationScore()}%
          </div>
        </div>
        <div className="bg-yellow-500/10 p-4 rounded-xl">
          🔮 {predictNext().toFixed(1)} W <br />
          {getTrend()} <br />
          📊 avg: {getPrediction().toFixed(1)} W
        </div>
      </div>
    </div>
  );
}
