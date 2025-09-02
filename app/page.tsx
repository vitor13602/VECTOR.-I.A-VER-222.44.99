"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, MicOff, Volume2, Clock, Calendar, Search, X, Brain, Calculator, BookOpen } from "lucide-react"

interface SearchWindow {
  id: string
  query: string
  results: string[]
}

interface FootballTeam {
  name: string
  league: string
  country: string
}

const footballTeams: FootballTeam[] = [
  { name: "Flamengo", league: "Brasileirão", country: "Brasil" },
  { name: "Palmeiras", league: "Brasileirão", country: "Brasil" },
  { name: "São Paulo", league: "Brasileirão", country: "Brasil" },
  { name: "Corinthians", league: "Brasileirão", country: "Brasil" },
  { name: "Real Madrid", league: "La Liga", country: "Espanha" },
  { name: "Barcelona", league: "La Liga", country: "Espanha" },
  { name: "Manchester United", league: "Premier League", country: "Inglaterra" },
  { name: "Liverpool", league: "Premier League", country: "Inglaterra" },
  { name: "Bayern Munich", league: "Bundesliga", country: "Alemanha" },
  { name: "PSG", league: "Ligue 1", country: "França" },
]

const knowledgeBase = {
  math: {
    operations: (expression: string) => {
      try {
        // Segurança: apenas operações matemáticas básicas
        const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, "")
        const result = Function(`"use strict"; return (${sanitized})`)()
        return `O resultado é ${result}`
      } catch {
        return "Não consegui calcular essa expressão"
      }
    },
  },

  definitions: {
    "inteligência artificial":
      "Inteligência Artificial é a capacidade de máquinas realizarem tarefas que normalmente requerem inteligência humana, como aprendizado, raciocínio e percepção.",
    javascript:
      "JavaScript é uma linguagem de programação interpretada, usada principalmente para desenvolvimento web e aplicações interativas.",
    python:
      "Python é uma linguagem de programação de alto nível, conhecida por sua sintaxe simples e versatilidade em diversas áreas.",
    futebol:
      "Futebol é um esporte coletivo jogado entre duas equipes de 11 jogadores, onde o objetivo é marcar gols no campo adversário.",
    brasil:
      "Brasil é o maior país da América do Sul, conhecido por sua diversidade cultural, natureza exuberante e paixão pelo futebol.",
  },

  jokes: [
    "Por que os programadores preferem o modo escuro? Porque a luz atrai bugs!",
    "O que o pato disse para a pata? Vem quá!",
    "Por que o livro de matemática estava triste? Porque tinha muitos problemas!",
    "O que a impressora falou para a outra impressora? Essa folha é sua ou é impressão minha?",
  ],

  facts: [
    "O Brasil tem mais de 200 milhões de habitantes",
    "A velocidade da luz é aproximadamente 300.000 km por segundo",
    "O coração humano bate cerca de 100.000 vezes por dia",
    "Existem mais de 7.000 idiomas falados no mundo",
    "A Amazônia produz cerca de 20% do oxigênio mundial",
  ],

  weather: {
    getWeatherInfo: () =>
      "Não tenho acesso aos dados meteorológicos em tempo real, mas posso sugerir que você verifique um site de previsão do tempo confiável.",
  },

  productivity: {
    tips: [
      "Use a técnica Pomodoro: 25 minutos de foco, 5 minutos de pausa",
      "Faça uma lista de tarefas prioritárias no início do dia",
      "Elimine distrações do seu ambiente de trabalho",
      "Defina metas específicas e mensuráveis",
      "Faça pausas regulares para manter a concentração",
    ],
  },
}

export default function VectoAI() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [transcript, setTranscript] = useState("")
  const [searchWindows, setSearchWindows] = useState<SearchWindow[]>([])
  const [audioWaves, setAudioWaves] = useState<number[]>(Array(20).fill(0))

  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<any>(null)

  // Atualizar relógio a cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Inicializar Speech Recognition e Synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "pt-BR"

        recognitionRef.current.onresult = (event: any) => {
          const current = event.resultIndex
          const transcript = event.results[current][0].transcript
          setTranscript(transcript)

          if (event.results[current].isFinal) {
            processCommand(transcript)
          }
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)
        }
      }

      // Speech Synthesis
      synthRef.current = window.speechSynthesis
    }
  }, [])

  // Animação das ondas sonoras
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isListening || isSpeaking) {
      interval = setInterval(() => {
        setAudioWaves((prev) => prev.map(() => Math.random() * 100))
      }, 100)
    } else {
      setAudioWaves(Array(20).fill(0))
    }
    return () => clearInterval(interval)
  }, [isListening, isSpeaking])

  const speak = (text: string) => {
    if (synthRef.current) {
      setIsSpeaking(true)
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = "pt-BR"
      utterance.rate = 0.9
      utterance.pitch = 1.1

      utterance.onend = () => {
        setIsSpeaking(false)
      }

      synthRef.current.speak(utterance)
    }
  }

  const processCommand = (command: string) => {
    const lowerCommand = command.toLowerCase()

    // Comandos de horário e data
    if (lowerCommand.includes("que horas") || lowerCommand.includes("hora")) {
      const timeString = currentTime.toLocaleTimeString("pt-BR")
      speak(`São ${timeString}`)
    } else if (lowerCommand.includes("que dia") || lowerCommand.includes("data")) {
      const dateString = currentTime.toLocaleDateString("pt-BR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      speak(`Hoje é ${dateString}`)
    }

    // Comandos de matemática
    else if (lowerCommand.includes("calcular") || lowerCommand.includes("quanto é")) {
      const mathExpression = command.replace(/calcular|quanto é/gi, "").trim()
      const result = knowledgeBase.math.operations(mathExpression)
      speak(result)
    }

    // Comandos de definições
    else if (lowerCommand.includes("o que é") || lowerCommand.includes("defina")) {
      const term = command
        .replace(/o que é|defina/gi, "")
        .trim()
        .toLowerCase()
      const definition = knowledgeBase.definitions[term]
      if (definition) {
        speak(definition)
      } else {
        speak(
          `Não tenho uma definição para ${term}. Posso explicar sobre inteligência artificial, JavaScript, Python, futebol e Brasil.`,
        )
      }
    }

    // Comandos de piadas
    else if (lowerCommand.includes("piada") || lowerCommand.includes("conte uma piada")) {
      const randomJoke = knowledgeBase.jokes[Math.floor(Math.random() * knowledgeBase.jokes.length)]
      speak(randomJoke)
    }

    // Comandos de curiosidades
    else if (lowerCommand.includes("curiosidade") || lowerCommand.includes("fato interessante")) {
      const randomFact = knowledgeBase.facts[Math.floor(Math.random() * knowledgeBase.facts.length)]
      speak(`Aqui está uma curiosidade: ${randomFact}`)
    }

    // Comandos de clima
    else if (lowerCommand.includes("tempo") || lowerCommand.includes("clima")) {
      speak(knowledgeBase.weather.getWeatherInfo())
    }

    // Comandos de produtividade
    else if (lowerCommand.includes("produtividade") || lowerCommand.includes("dica")) {
      const randomTip =
        knowledgeBase.productivity.tips[Math.floor(Math.random() * knowledgeBase.productivity.tips.length)]
      speak(`Aqui está uma dica de produtividade: ${randomTip}`)
    }

    // Comandos de conversação
    else if (lowerCommand.includes("como você está") || lowerCommand.includes("tudo bem")) {
      speak("Estou funcionando perfeitamente! Pronta para ajudar você com qualquer coisa que precisar.")
    } else if (lowerCommand.includes("obrigado") || lowerCommand.includes("valeu")) {
      speak("De nada! Estou sempre aqui para ajudar. Precisa de mais alguma coisa?")
    } else if (lowerCommand.includes("tchau") || lowerCommand.includes("até logo")) {
      speak("Até logo! Foi um prazer ajudar você hoje. Volte sempre!")
    }

    // Comandos de ajuda
    else if (lowerCommand.includes("ajuda") || lowerCommand.includes("comandos")) {
      speak(
        "Posso ajudar com cálculos, definições, piadas, curiosidades, dicas de produtividade, informações sobre futebol, horário, data e muito mais! Experimente perguntar 'o que é inteligência artificial' ou 'calcule 15 mais 25'.",
      )
    }

    // Futebol (mantido do código original)
    else if (lowerCommand.includes("futebol") || lowerCommand.includes("time")) {
      const teamMentioned = footballTeams.find((team) => lowerCommand.includes(team.name.toLowerCase()))

      if (teamMentioned) {
        speak(`${teamMentioned.name} é um time da ${teamMentioned.league}, do ${teamMentioned.country}`)
      } else {
        speak("Posso falar sobre times como Flamengo, Palmeiras, Real Madrid, Barcelona e muitos outros!")
      }
    }

    // Pesquisas (mantido do código original)
    else if (lowerCommand.includes("pesquisar") || lowerCommand.includes("buscar")) {
      const query = command.replace(/pesquisar|buscar/gi, "").trim()
      if (query) {
        createSearchWindow(query)
        speak(`Pesquisando por ${query}`)
      }
    }

    // Saudações (mantido do código original)
    else if (lowerCommand.includes("olá") || lowerCommand.includes("oi")) {
      speak("Olá! Eu sou a Vecto, sua assistente de IA. Como posso ajudar você hoje?")
    }

    // Comando padrão expandido
    else {
      speak(
        "Posso ajudar com cálculos, definições, piadas, curiosidades, dicas de produtividade, horário, data, futebol ou pesquisas. Diga 'ajuda' para ver todos os comandos disponíveis.",
      )
    }
  }

  const createSearchWindow = (query: string) => {
    const newWindow: SearchWindow = {
      id: Date.now().toString(),
      query,
      results: [`Resultado 1 para "${query}"`, `Resultado 2 para "${query}"`, `Resultado 3 para "${query}"`],
    }
    setSearchWindows((prev) => [...prev, newWindow])
  }

  const closeSearchWindow = (id: string) => {
    setSearchWindows((prev) => prev.filter((window) => window.id !== id))
  }

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      recognitionRef.current?.start()
      setIsListening(true)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-6xl font-bold text-glow mb-4">VECTO</h1>
        <p className="text-xl text-muted-foreground">Assistente de IA Avançada - Pergunte Qualquer Coisa!</p>
      </div>

      {/* Main Interface */}
      <div className="max-w-4xl mx-auto">
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-4 neon-border">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-accent" />
              <div>
                <p className="text-sm text-muted-foreground">Horário</p>
                <p className="font-mono text-lg">{currentTime.toLocaleTimeString("pt-BR")}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 neon-border">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" />
              <div>
                <p className="text-sm text-muted-foreground">Data</p>
                <p className="font-mono text-lg">{currentTime.toLocaleDateString("pt-BR")}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 neon-border">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-accent" />
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant={isListening ? "default" : "secondary"}>
                  {isListening ? "Ouvindo" : isSpeaking ? "Falando" : "Aguardando"}
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Voice Interface */}
        <Card className="p-8 mb-8 neon-border">
          <div className="text-center">
            {/* Audio Waves */}
            <div className="flex justify-center items-end gap-1 mb-6 h-20">
              {audioWaves.map((height, index) => (
                <div
                  key={index}
                  className="bg-accent wave-animation"
                  style={{
                    width: "4px",
                    height: `${Math.max(4, height)}%`,
                    animationDelay: `${index * 0.1}s`,
                  }}
                />
              ))}
            </div>

            {/* Microphone Button */}
            <Button
              onClick={toggleListening}
              size="lg"
              className={`w-20 h-20 rounded-full ${isListening ? "pulse-glow" : ""}`}
              variant={isListening ? "default" : "outline"}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </Button>

            <p className="mt-4 text-lg">{isListening ? "Fale agora..." : "Clique para falar com a Vecto"}</p>

            {transcript && <p className="mt-2 text-accent font-mono">"{transcript}"</p>}
          </div>
        </Card>

        <Card className="p-6 mb-8 neon-border">
          <h3 className="text-xl font-bold mb-4 text-accent flex items-center gap-2">
            <Brain className="w-6 h-6" />
            Comandos Disponíveis:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <p className="font-semibold flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                Matemática
              </p>
              <p className="text-sm text-muted-foreground">"Calcule 25 + 30" / "Quanto é 10 * 5?"</p>
            </div>
            <div>
              <p className="font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Definições
              </p>
              <p className="text-sm text-muted-foreground">"O que é JavaScript?" / "Defina Python"</p>
            </div>
            <div>
              <p className="font-semibold">😄 Entretenimento</p>
              <p className="text-sm text-muted-foreground">"Conte uma piada" / "Curiosidade"</p>
            </div>
            <div>
              <p className="font-semibold">🕐 Horário e Data</p>
              <p className="text-sm text-muted-foreground">"Que horas são?" / "Que dia é hoje?"</p>
            </div>
            <div>
              <p className="font-semibold">⚽ Futebol</p>
              <p className="text-sm text-muted-foreground">"Fale sobre o Flamengo" / "Times de futebol"</p>
            </div>
            <div>
              <p className="font-semibold">🔍 Pesquisas</p>
              <p className="text-sm text-muted-foreground">"Pesquisar tecnologia" / "Buscar receitas"</p>
            </div>
            <div>
              <p className="font-semibold">💡 Produtividade</p>
              <p className="text-sm text-muted-foreground">"Dica de produtividade" / "Como ser mais produtivo?"</p>
            </div>
            <div>
              <p className="font-semibold">🌤️ Clima</p>
              <p className="text-sm text-muted-foreground">"Como está o tempo?" / "Previsão do clima"</p>
            </div>
            <div>
              <p className="font-semibold">💬 Conversação</p>
              <p className="text-sm text-muted-foreground">"Como você está?" / "Obrigado" / "Ajuda"</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-accent/10 rounded-lg">
            <p className="text-sm text-accent font-medium">
              💡 Dica: Diga "ajuda" para ouvir todos os comandos disponíveis!
            </p>
          </div>
        </Card>
      </div>

      {/* Search Windows */}
      {searchWindows.map((window) => (
        <div
          key={window.id}
          className="fixed top-20 right-4 w-80 bg-card border border-accent rounded-lg shadow-lg z-50"
          style={{
            transform: `translateY(${searchWindows.indexOf(window) * 20}px)`,
          }}
        >
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-accent" />
              <h4 className="font-semibold">Pesquisa</h4>
            </div>
            <Button variant="ghost" size="sm" onClick={() => closeSearchWindow(window.id)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-4">
            <p className="font-medium mb-2">"{window.query}"</p>
            <div className="space-y-2">
              {window.results.map((result, index) => (
                <p key={index} className="text-sm text-muted-foreground">
                  {result}
                </p>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
