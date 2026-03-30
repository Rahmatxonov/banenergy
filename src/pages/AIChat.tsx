import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, Send, User, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIChat() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getAIResponse = (question: string): string => {
    const lang = i18n.language;
    const lowerQ = question.toLowerCase();

    const responses: Record<string, Record<string, string>> = {
      uz: {
        save: "Elektr energiyasini tejash uchun:\n1. LED lampalardan foydalaning\n2. Qurilmalarni ishlatmayotganingizda o'chiring\n3. Energiya tejamkor qurilmalarni tanlang\n4. Konditsionerdan oqilona foydalaning\n5. Tabiiy yorug'likdan maksimal foydalaning",
        solar: "Quyosh panellari yorug'lik energiyasini elektr energiyasiga aylantiradi. Fotovoltaik hujayralar quyosh nurlarini qabul qilganda, elektronlar harakatlanib elektr tokini hosil qiladi. Bu toza va qayta tiklanadigan energiya manbai.",
        devices: "Ko'proq energiya sarflaydigan qurilmalar:\n1. Konditsioner (2000-3000W)\n2. Elektr pech (2000-5000W)\n3. Sovutgich (150-400W)\n4. Kir yuvish mashinasi (500-2000W)\n5. Kompyuter va monitor (200-500W)",
        default: "Men energiya va elektr bilan bog'liq savollaringizga javob berishga tayyorman. Masalan:\n- Elektr energiyasini qanday tejash mumkin?\n- Quyosh panellari qanday ishlaydi?\n- Qaysi qurilmalar ko'proq energiya sarflaydi?",
      },
      en: {
        save: "To save electricity:\n1. Use LED bulbs\n2. Turn off devices when not in use\n3. Choose energy-efficient appliances\n4. Use air conditioning wisely\n5. Maximize natural lighting",
        solar: "Solar panels convert light energy into electrical energy. When photovoltaic cells receive sunlight, electrons move and generate electric current. This is a clean and renewable energy source.",
        devices: "Devices that consume more energy:\n1. Air conditioner (2000-3000W)\n2. Electric stove (2000-5000W)\n3. Refrigerator (150-400W)\n4. Washing machine (500-2000W)\n5. Computer and monitor (200-500W)",
        default: "I'm ready to answer your questions about energy and electricity. For example:\n- How can I save electricity?\n- How do solar panels work?\n- Which devices consume more energy?",
      },
      ru: {
        save: "Для экономии электроэнергии:\n1. Используйте LED лампы\n2. Выключайте устройства при неиспользовании\n3. Выбирайте энергоэффективные приборы\n4. Разумно используйте кондиционер\n5. Максимально используйте естественное освещение",
        solar: "Солнечные панели преобразуют световую энергию в электрическую. Когда фотоэлектрические элементы получают солнечный свет, электроны движутся и генерируют электрический ток. Это чистый и возобновляемый источник энергии.",
        devices: "Устройства, потребляющие больше энергии:\n1. Кондиционер (2000-3000W)\n2. Электрическая плита (2000-5000W)\n3. Холодильник (150-400W)\n4. Стиральная машина (500-2000W)\n5. Компьютер и монитор (200-500W)",
        default: "Я готов ответить на ваши вопросы об энергии и электричестве. Например:\n- Как можно сэкономить электроэнергию?\n- Как работают солнечные панели?\n- Какие устройства потребляют больше энергии?",
      },
      cn: {
        save: "节约电力的方法：\n1. 使用LED灯泡\n2. 不用时关闭设备\n3. 选择节能电器\n4. 明智使用空调\n5. 最大化利用自然光",
        solar: "太阳能电池板将光能转换为电能。当光伏电池接收阳光时，电子移动并产生电流。这是一种清洁和可再生的能源。",
        devices: "耗能较多的设备：\n1. 空调 (2000-3000W)\n2. 电炉 (2000-5000W)\n3. 冰箱 (150-400W)\n4. 洗衣机 (500-2000W)\n5. 电脑和显示器 (200-500W)",
        default: "我准备回答您关于能源和电力的问题。例如：\n- 如何节约电力？\n- 太阳能电池板如何工作？\n- 哪些设备消耗更多能源？",
      },
    };

    const langResponses = responses[lang] || responses.uz;

    if (lowerQ.includes('sav') || lowerQ.includes('tej') || lowerQ.includes('экономи') || lowerQ.includes('节约')) {
      return langResponses.save;
    } else if (lowerQ.includes('solar') || lowerQ.includes('quyosh') || lowerQ.includes('солнеч') || lowerQ.includes('太阳')) {
      return langResponses.solar;
    } else if (lowerQ.includes('device') || lowerQ.includes('qurilma') || lowerQ.includes('устройств') || lowerQ.includes('设备')) {
      return langResponses.devices;
    }

    return langResponses.default;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getAIResponse(input),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setLoading(false);
    }, 1000);
  };

  const exampleQuestions = [
    t('ai.example1'),
    t('ai.example2'),
    t('ai.example3'),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-64 h-64 bg-green-300 dark:bg-green-900 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-50 animate-pulse" />
        <div className="absolute bottom-20 left-10 w-64 h-64 bg-teal-300 dark:bg-teal-900 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-50 animate-pulse animation-delay-2000" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-screen flex flex-col">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Bot className="w-10 h-10 text-green-500" />
            {t('ai.title')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">{t('ai.subtitle')}</p>
        </div>

        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-2xl">
              <Sparkles className="w-16 h-16 text-green-500 mx-auto mb-6 animate-pulse" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {t('ai.title')}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">{t('ai.subtitle')}</p>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t('ai.examples')}
                </p>
                {exampleQuestions.map((question, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInput(question)}
                    className="block w-full p-4 bg-white dark:bg-gray-800 rounded-xl text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
                  >
                    <p className="text-gray-700 dark:text-gray-300">{question}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <div className="flex-1 overflow-y-auto mb-6 space-y-4 scrollbar-thin">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[70%] p-4 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-md'
                  }`}
                >
                  <p className="whitespace-pre-line">{message.content}</p>
                  <p
                    className={`text-xs mt-2 ${
                      message.role === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-md">
                  <p className="text-gray-600 dark:text-gray-400">{t('ai.thinking')}</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('ai.placeholder')}
            disabled={loading}
            className="w-full px-6 py-4 pr-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 shadow-lg"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      <style>{`
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #9CA3AF;
          border-radius: 3px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #6B7280;
        }
      `}</style>
    </div>
  );
}
