import { useState } from 'react'
import { Bot, Headset, MessageSquare, MessagesSquare } from 'lucide-react'
import { BarBreakdownChart } from '@/components/charts/BarBreakdownChart'
import { ChartCard } from '@/components/charts/ChartCard'
import { CHART_COLORS } from '@/components/charts/chartTheme'
import { TrendLineChart } from '@/components/charts/TrendLineChart'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { ErrorState } from '@/components/common/ErrorState'

import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { RangeSelect } from '@/components/reports/RangeSelect'
import { Card } from '@/components/ui/card'
import { useChatbotAnalytics } from '@/hooks/useAnalytics'
import type { ChatbotTopic } from '@/types/analytics'
import { CHATBOT_RANGES } from '@/utils/reportRange'
import type { ReportRange } from '@/utils/reportRange'

const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0

const topicColumns: DataTableColumn<ChatbotTopic>[] = [
  {
    key: 'topic',
    header: 'Topic',
    cell: (row) => <span className="font-medium">{row.topic}</span>,
  },
  { key: 'conversations', header: 'Conversations', cell: (row) => row.conversations },
  { key: 'escalated', header: 'Escalated', cell: (row) => row.escalated },
  {
    key: 'rate',
    header: 'Escalation rate',
    cell: (row) => `${percent(row.escalated, row.conversations)}%`,
  },
]

export default function AdminChatbotAnalyticsPage() {
  const [range, setRange] = useState<ReportRange>('30')
  const query = useChatbotAnalytics(Number(range))
  const data = query.data

  const header = (
    <PageHeader
      title="Chatbot analytics"
      description="How the AI assistant handles customer questions."
      actions={
        <RangeSelect value={range} options={CHATBOT_RANGES} onChange={setRange} />
      }
    />
  )

  if (query.isError) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <ErrorState
            message={query.error.message}
            onRetry={() => query.refetch()}
          />
        </Card>
      </div>
    )
  }

  const isLoading = query.isPending

  return (
    <div className="space-y-6">
      {header}


      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Conversations"
          value={data?.totalConversations ?? 0}
          icon={MessagesSquare}
          isLoading={isLoading}
        />
        <StatCard
          label="Resolved by assistant"
          value={data?.resolvedByBot ?? 0}
          icon={Bot}
          hint={
            data
              ? `${percent(data.resolvedByBot, data.totalConversations)}% of conversations`
              : undefined
          }
          isLoading={isLoading}
        />
        <StatCard
          label="Escalated to an employee"
          value={data?.escalatedToEmployee ?? 0}
          icon={Headset}
          hint={
            data
              ? `${percent(data.escalatedToEmployee, data.totalConversations)}% of conversations`
              : undefined
          }
          isLoading={isLoading}
        />
        <StatCard
          label="Avg. messages per chat"
          value={data?.avgMessagesPerConversation ?? 0}
          icon={MessageSquare}
          isLoading={isLoading}
        />
      </div>

      <ChartCard
        title="Conversations over time"
        description={`Per ${Number(range) <= 31 ? 'day' : 'week'}.`}
        isLoading={isLoading}
        isEmpty={!data || data.trend.length === 0}
      >
        {data && (
          <TrendLineChart
            data={data.trend}
            xKey="label"
            series={[
              {
                key: 'conversations',
                label: 'Conversations',
                color: CHART_COLORS.primary,
              },
              {
                key: 'escalated',
                label: 'Escalated',
                color: CHART_COLORS.warning,
              },
            ]}
          />
        )}
      </ChartCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Conversations by topic"
          isLoading={isLoading}
          isEmpty={!data || data.topics.length === 0}
        >
          {data && (
            <BarBreakdownChart
              layout="vertical"
              valueLabel="Conversations"
              items={data.topics.map((topic) => ({
                key: topic.id,
                label: topic.topic,
                value: topic.conversations,
              }))}
            />
          )}
        </ChartCard>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Topic details</h2>
          <DataTable
            columns={topicColumns}
            data={data?.topics ?? []}
            getRowKey={(row) => row.id}
            isLoading={isLoading}
            emptyTitle="No topics yet"
          />
        </section>
      </div>
    </div>
  )
}