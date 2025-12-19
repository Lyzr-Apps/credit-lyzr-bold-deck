'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { Copy, AlertCircle, CheckCircle } from 'lucide-react'

const MANAGER_AGENT_ID = '6945261a8c35493b7de6e9cb'

interface MonthlyItem {
  category: string
  description: string
  quantity: number
  unitCost: number
  totalCost: number
}

interface CostBreakdown {
  onetime: {
    agents: number
    knowledgeBases: number
    tools: number
    total: number
  }
  monthly: {
    total: number
    itemized: MonthlyItem[]
  }
  annual: number
}

interface Architecture {
  agents: {
    count: number
    list: Array<{
      name: string
      type: string
      purpose: string
    }>
  }
  knowledgeBases: {
    count: number
    description: string
  }
  tools: Array<{
    name: string
    description: string
  }>
  rationale: string
}

interface MonthlyUsage {
  sessions: number
  queriesPerSession: number
  totalQueries: number
  estimatedTokensPerQuery: number
  totalMonthlyTokens: number
}

interface CalculatorResponse {
  problemSummary: string
  complexity: string
  monthlyUsage: MonthlyUsage
  architecture: Architecture
  costBreakdown: CostBreakdown
  costDrivers: string[]
  optimizationTips: string[]
}

interface APIResponse {
  success: boolean
  response: CalculatorResponse
  raw_response?: string
  error?: string
}

const SAMPLE_DATA: CalculatorResponse = {
  problemSummary:
    'Design and cost estimation for a customer support chatbot using GPT-5. It will handle 3,000 monthly sessions, each with 5 queries, leveraging 2 knowledge bases.',
  complexity: 'Medium',
  monthlyUsage: {
    sessions: 3000,
    queriesPerSession: 5,
    totalQueries: 15000,
    estimatedTokensPerQuery: 1485,
    totalMonthlyTokens: 22275000,
  },
  architecture: {
    agents: {
      count: 2,
      list: [
        {
          name: 'Chatbot Manager Agent',
          type: 'manager',
          purpose: 'Route queries, maintain session context, manage conversation state.',
        },
        {
          name: 'Support Specialist Agent',
          type: 'specialist',
          purpose: 'Retrieve and synthesize answers from integrated knowledge bases.',
        },
      ],
    },
    knowledgeBases: {
      count: 2,
      description: 'Two structured KBs (product help articles, FAQs), each moderate in size, accessed via semantic retrieval on every query.',
    },
    tools: [
      {
        name: 'Knowledge Base Retrieval',
        description: 'Connectors to fetch relevant entries from both knowledge bases for each query.',
      },
    ],
    rationale:
      'Two-agent setup for effective session management and support, with two KBs and retrieval tooling; architecture fits robust customer support needs.',
  },
  costBreakdown: {
    onetime: {
      agents: 100,
      knowledgeBases: 400,
      tools: 50,
      total: 550,
    },
    monthly: {
      total: 900.5,
      itemized: [
        {
          category: 'Agent Maintenance',
          description: 'Manager + Specialist agents',
          quantity: 2,
          unitCost: 62.5,
          totalCost: 125,
        },
        {
          category: 'Manager Agent Uplift',
          description: 'Extra cost for manager capabilities',
          quantity: 1,
          unitCost: 25,
          totalCost: 25,
        },
        {
          category: 'Knowledge Base Maintenance',
          description: '2 KBs @ 100 credits each',
          quantity: 2,
          unitCost: 100,
          totalCost: 200,
        },
        {
          category: 'Knowledge Base Retrieval',
          description: 'Estimated 30M tokens retrieved/mo @ 0.001 credit/1000 tokens',
          quantity: 45000,
          unitCost: 0.001,
          totalCost: 45,
        },
        {
          category: 'Model Token Usage',
          description: '22.275M tokens @ 0.02 credits/1K tokens',
          quantity: 22275,
          unitCost: 0.02,
          totalCost: 445.5,
        },
        {
          category: 'Tool Integration',
          description: '1 tool @ 25 credits/mo',
          quantity: 1,
          unitCost: 25,
          totalCost: 25,
        },
        {
          category: 'Session Overhead',
          description: '1.5K units @ 10 credits/1K sessions',
          quantity: 1.5,
          unitCost: 10,
          totalCost: 15,
        },
      ],
    },
    annual: 10806,
  },
  costDrivers: [
    'Model token usage (GPT-5 costs are significant at high volume)',
    'Knowledge base maintenance and retrieval fees',
    'Agent management overhead (manager agent costs)',
  ],
  optimizationTips: [
    'Switch to GPT-5-mini/nano if possible to reduce token costs.',
    'Optimize KB retrieval to minimize token/context size per query.',
    'Monitor and optimize token usage per query.',
    'Consolidate agents if functional scope allows.',
  ],
}

const QUICK_EXAMPLES = [
  {
    label: 'Customer Support Bot',
    problem: 'Build a customer support chatbot with multiple knowledge bases',
    sessions: 3000,
    queriesPerSession: 5,
    tokensPerQuery: 1000,
    model: 'GPT-5',
  },
  {
    label: 'Resume Screening Agent',
    problem: 'Automated resume screening system with skill matching',
    sessions: 5000,
    queriesPerSession: 3,
    tokensPerQuery: 800,
    model: 'GPT-4o',
  },
  {
    label: 'Research Assistant',
    problem: 'AI research assistant that analyzes documents and generates summaries',
    sessions: 1000,
    queriesPerSession: 10,
    tokensPerQuery: 2000,
    model: 'GPT-5',
  },
]

function Header() {
  return (
    <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-8 py-6">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold mb-2">Lyzr Credit Calculator</h1>
        <p className="text-purple-100">Estimate your infrastructure costs with precision</p>
      </div>
    </div>
  )
}

function ComplexityBadge({ complexity }: { complexity: string }) {
  const colorMap: { [key: string]: string } = {
    Low: 'bg-green-100 text-green-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    High: 'bg-red-100 text-red-800',
  }
  return (
    <Badge className={cn('text-sm font-medium', colorMap[complexity] || 'bg-gray-100 text-gray-800')}>
      {complexity} Complexity
    </Badge>
  )
}

function ArchitectureSummary({ architecture, monthlyUsage }: { architecture: Architecture; monthlyUsage: MonthlyUsage }) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      <Card className="bg-slate-50">
        <CardContent className="pt-6">
          <div className="text-sm text-slate-600 mb-1">Agents</div>
          <div className="text-3xl font-bold text-purple-600">{architecture.agents.count}</div>
        </CardContent>
      </Card>
      <Card className="bg-slate-50">
        <CardContent className="pt-6">
          <div className="text-sm text-slate-600 mb-1">Knowledge Bases</div>
          <div className="text-3xl font-bold text-purple-600">{architecture.knowledgeBases.count}</div>
        </CardContent>
      </Card>
      <Card className="bg-slate-50">
        <CardContent className="pt-6">
          <div className="text-sm text-slate-600 mb-1">Tools</div>
          <div className="text-3xl font-bold text-purple-600">{architecture.tools.length}</div>
        </CardContent>
      </Card>
      <Card className="bg-slate-50">
        <CardContent className="pt-6">
          <div className="text-sm text-slate-600 mb-1">Monthly Tokens</div>
          <div className="text-3xl font-bold text-purple-600">{formatNumber(monthlyUsage.totalMonthlyTokens)}</div>
        </CardContent>
      </Card>
    </div>
  )
}

function CostBreakdownTable({ costBreakdown }: { costBreakdown: CostBreakdown }) {
  return (
    <div className="space-y-6 mb-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">One-Time Costs</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-sm text-slate-600">Agent Setup</div>
            <div className="text-2xl font-bold text-blue-600">${costBreakdown.onetime.agents}</div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-sm text-slate-600">Knowledge Bases</div>
            <div className="text-2xl font-bold text-blue-600">${costBreakdown.onetime.knowledgeBases}</div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-sm text-slate-600">Tools</div>
            <div className="text-2xl font-bold text-blue-600">${costBreakdown.onetime.tools}</div>
          </div>
          <div className="p-4 bg-purple-100 rounded-lg border border-purple-300">
            <div className="text-sm text-slate-600 font-semibold">Total One-Time</div>
            <div className="text-2xl font-bold text-purple-600">${costBreakdown.onetime.total}</div>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Monthly Costs Breakdown</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100">
              <TableRow>
                <TableHead className="text-slate-900 font-semibold">Category</TableHead>
                <TableHead className="text-slate-900 font-semibold">Description</TableHead>
                <TableHead className="text-right text-slate-900 font-semibold">Qty</TableHead>
                <TableHead className="text-right text-slate-900 font-semibold">Unit Cost</TableHead>
                <TableHead className="text-right text-slate-900 font-semibold">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costBreakdown.monthly.itemized.map((item, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50">
                  <TableCell className="font-medium text-slate-900">{item.category}</TableCell>
                  <TableCell className="text-slate-600">{item.description}</TableCell>
                  <TableCell className="text-right text-slate-900">{item.quantity}</TableCell>
                  <TableCell className="text-right text-slate-900">${item.unitCost.toFixed(3)}</TableCell>
                  <TableCell className="text-right font-semibold text-slate-900">${item.totalCost.toFixed(2)}</TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-purple-50 font-bold border-t-2 border-purple-200">
                <TableCell colSpan={4} className="text-slate-900">
                  Monthly Total
                </TableCell>
                <TableCell className="text-right text-purple-600">${costBreakdown.monthly.total.toFixed(2)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-slate-50 to-slate-100">
          <CardContent className="pt-6">
            <div className="text-sm text-slate-600 mb-1">Monthly Cost</div>
            <div className="text-3xl font-bold text-slate-900">${costBreakdown.monthly.total.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-slate-50 to-slate-100">
          <CardContent className="pt-6">
            <div className="text-sm text-slate-600 mb-1">Annual Projection</div>
            <div className="text-3xl font-bold text-slate-900">${costBreakdown.annual.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-100 to-purple-50">
          <CardContent className="pt-6">
            <div className="text-sm text-slate-600 mb-1">Total Investment</div>
            <div className="text-3xl font-bold text-purple-600">${(costBreakdown.onetime.total + costBreakdown.annual).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function CostDriversAndTips({ costDrivers, optimizationTips }: { costDrivers: string[]; optimizationTips: string[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Cost Drivers</h3>
        <ul className="space-y-3">
          {costDrivers.map((driver, idx) => (
            <li key={idx} className="flex gap-3 items-start p-3 bg-orange-50 rounded-lg border border-orange-200">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <span className="text-slate-700">{driver}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Optimization Tips</h3>
        <ul className="space-y-3">
          {optimizationTips.map((tip, idx) => (
            <li key={idx} className="flex gap-3 items-start p-3 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-slate-700">{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState('')
  const [sessions, setSessions] = useState(1000)
  const [queriesPerSession, setQueriesPerSession] = useState(10)
  const [tokensPerQuery, setTokensPerQuery] = useState(1000)
  const [model, setModel] = useState('GPT-5')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<CalculatorResponse | null>(SAMPLE_DATA)
  const [showCopiedAlert, setShowCopiedAlert] = useState(false)
  const [showErrorDialog, setShowErrorDialog] = useState(false)

  const charCount = problemStatement.length

  const handleQuickExample = (example: (typeof QUICK_EXAMPLES)[0]) => {
    setProblemStatement(example.problem)
    setSessions(example.sessions)
    setQueriesPerSession(example.queriesPerSession)
    setTokensPerQuery(example.tokensPerQuery)
    setModel(example.model)
  }

  const handleCalculate = async () => {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      setShowErrorDialog(true)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: MANAGER_AGENT_ID,
          message: `Problem: ${problemStatement}\nMonthly Sessions: ${sessions}\nQueries Per Session: ${queriesPerSession}\nTokens Per Query: ${tokensPerQuery}\nModel: ${model}`,
        }),
      })

      const data: APIResponse = await res.json()

      if (data.success && data.response) {
        setResponse(data.response as CalculatorResponse)
      } else {
        setError(data.error || 'Failed to calculate credits. Please try again.')
        setShowErrorDialog(true)
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
      setShowErrorDialog(true)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setProblemStatement('')
    setSessions(1000)
    setQueriesPerSession(10)
    setTokensPerQuery(1000)
    setModel('GPT-5')
    setResponse(SAMPLE_DATA)
    setError(null)
  }

  const handleCopyCostBreakdown = () => {
    if (!response) return

    const text = `COST BREAKDOWN
================
One-Time Costs:
- Agents: $${response.costBreakdown.onetime.agents}
- Knowledge Bases: $${response.costBreakdown.onetime.knowledgeBases}
- Tools: $${response.costBreakdown.onetime.tools}
- Total One-Time: $${response.costBreakdown.onetime.total}

Monthly Costs: $${response.costBreakdown.monthly.total.toFixed(2)}
Annual Projection: $${response.costBreakdown.annual.toLocaleString()}

Monthly Breakdown:
${response.costBreakdown.monthly.itemized.map((item) => `- ${item.category}: $${item.totalCost.toFixed(2)}`).join('\n')}`

    navigator.clipboard.writeText(text)
    setShowCopiedAlert(true)
    setTimeout(() => setShowCopiedAlert(false), 2000)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="flex flex-col lg:flex-row h-screen lg:h-[calc(100vh-120px)] overflow-hidden">
        {/* Left Panel - Inputs */}
        <div className="w-full lg:w-1/2 bg-white border-r border-slate-200 overflow-y-auto p-8">
          <div className="max-w-2xl">
            {/* Problem Statement Card */}
            <Card className="mb-8 border-slate-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Problem Statement</CardTitle>
                <CardDescription>Describe your use case and requirements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="problem" className="text-slate-700 mb-2 block">
                    What are you building?
                  </Label>
                  <Textarea
                    id="problem"
                    placeholder="Build a customer support chatbot with multiple knowledge bases..."
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value.slice(0, 2000))}
                    className="min-h-[120px] resize-none border-slate-300 focus:border-purple-500 focus:ring-purple-500"
                  />
                  <div className="mt-2 text-sm text-slate-600 text-right">
                    {charCount} / 2000
                  </div>
                </div>

                <div>
                  <Label className="text-slate-700 mb-3 block font-medium">Quick Examples</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {QUICK_EXAMPLES.map((example) => (
                      <Button
                        key={example.label}
                        variant="outline"
                        onClick={() => handleQuickExample(example)}
                        className="justify-start text-slate-700 hover:bg-purple-50 hover:text-purple-700 border-slate-300"
                      >
                        {example.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Usage Parameters Card */}
            <Card className="mb-8 border-slate-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Usage Parameters</CardTitle>
                <CardDescription>Configure your expected usage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Monthly Sessions */}
                <div>
                  <Label className="text-slate-700 mb-3 block">
                    Monthly Sessions: <span className="font-bold text-purple-600">{sessions.toLocaleString()}</span>
                  </Label>
                  <Slider
                    value={[sessions]}
                    onValueChange={(value) => setSessions(value[0])}
                    min={1}
                    max={100000}
                    step={100}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>1</span>
                    <span>100,000</span>
                  </div>
                </div>

                {/* Queries Per Session */}
                <div>
                  <Label className="text-slate-700 mb-3 block">
                    Queries Per Session: <span className="font-bold text-purple-600">{queriesPerSession}</span>
                  </Label>
                  <Slider
                    value={[queriesPerSession]}
                    onValueChange={(value) => setQueriesPerSession(value[0])}
                    min={1}
                    max={50}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>1</span>
                    <span>50</span>
                  </div>
                </div>

                {/* Tokens Per Query */}
                <div>
                  <Label className="text-slate-700 mb-3 block">
                    Tokens Per Query: <span className="font-bold text-purple-600">{tokensPerQuery.toLocaleString()}</span>
                  </Label>
                  <Slider
                    value={[tokensPerQuery]}
                    onValueChange={(value) => setTokensPerQuery(value[0])}
                    min={500}
                    max={50000}
                    step={500}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>500</span>
                    <span>50,000</span>
                  </div>
                </div>

                {/* Model Selection */}
                <div>
                  <Label htmlFor="model" className="text-slate-700 mb-2 block">
                    AI Model
                  </Label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger id="model" className="border-slate-300 focus:border-purple-500 focus:ring-purple-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GPT-5">GPT-5</SelectItem>
                      <SelectItem value="GPT-5-mini">GPT-5-mini</SelectItem>
                      <SelectItem value="GPT-5-nano">GPT-5-nano</SelectItem>
                      <SelectItem value="GPT-4.1">GPT-4.1</SelectItem>
                      <SelectItem value="GPT-4o">GPT-4o</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={handleCalculate}
                disabled={loading}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold h-12"
              >
                {loading ? 'Calculating...' : 'Calculate Credits'}
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                className="flex-1 border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold h-12"
              >
                Reset
              </Button>
            </div>
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="w-full lg:w-1/2 bg-gradient-to-b from-slate-50 to-slate-100 overflow-y-auto p-8">
          <div className="max-w-2xl">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-96">
                <Progress value={65} className="w-32 mb-4 h-2" />
                <p className="text-slate-600 font-medium">Calculating your credit estimate...</p>
              </div>
            ) : response ? (
              <div className="space-y-6">
                {/* Problem Summary */}
                <Card className="border-slate-200 bg-white">
                  <CardContent className="pt-6">
                    <div className="mb-4 flex items-start justify-between">
                      <h2 className="text-lg font-semibold text-slate-900 flex-1 pr-4">{response.problemSummary}</h2>
                      <ComplexityBadge complexity={response.complexity} />
                    </div>
                    <Separator className="my-4" />
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-slate-600">Total Queries/Month</div>
                        <div className="font-bold text-slate-900">{response.monthlyUsage.totalQueries.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-slate-600">Total Tokens/Month</div>
                        <div className="font-bold text-slate-900">
                          {(response.monthlyUsage.totalMonthlyTokens / 1000000).toFixed(1)}M
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Architecture Summary */}
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Architecture Summary</h2>
                  <ArchitectureSummary architecture={response.architecture} monthlyUsage={response.monthlyUsage} />
                </div>

                {/* Architecture Details */}
                <Card className="border-slate-200 bg-white">
                  <CardHeader>
                    <CardTitle className="text-slate-900">Recommended Architecture</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Agents</h4>
                      <ul className="space-y-2">
                        {response.architecture.agents.list.map((agent, idx) => (
                          <li key={idx} className="text-sm p-3 bg-slate-50 rounded-lg border border-slate-200">
                            <div className="font-medium text-slate-900">{agent.name}</div>
                            <div className="text-slate-600 text-xs mt-1">{agent.purpose}</div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Knowledge Bases</h4>
                      <p className="text-sm text-slate-700">{response.architecture.knowledgeBases.description}</p>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Rationale</h4>
                      <p className="text-sm text-slate-700">{response.architecture.rationale}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Breakdown */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-900">Cost Analysis</h2>
                    <Button
                      onClick={handleCopyCostBreakdown}
                      size="sm"
                      variant="outline"
                      className="border-slate-300 text-slate-700 hover:bg-slate-100"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                  </div>
                  <CostBreakdownTable costBreakdown={response.costBreakdown} />
                </div>

                {/* Cost Drivers and Tips */}
                <CostDriversAndTips costDrivers={response.costDrivers} optimizationTips={response.optimizationTips} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-center">
                <p className="text-slate-600 font-medium">Waiting for calculation...</p>
                <p className="text-sm text-slate-500 mt-1">Click Calculate Credits to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Error Dialog */}
      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-900">Error</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-700">{error}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="bg-purple-600 hover:bg-purple-700 text-white">OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Copied Alert */}
      {showCopiedAlert && (
        <Alert className="fixed bottom-4 right-4 w-auto bg-green-50 border-green-200">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">Cost breakdown copied to clipboard!</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
