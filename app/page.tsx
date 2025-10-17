import EstimatorTool from "@/components/estimator-tool"
import JobEstimator from "@/components/job-estimator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6">Construction Project Estimator</h1>

      <Tabs defaultValue="modern" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="modern">Modern Estimator</TabsTrigger>
          <TabsTrigger value="classic">Classic Estimator</TabsTrigger>
        </TabsList>

        <TabsContent value="modern">
          <EstimatorTool />
        </TabsContent>

        <TabsContent value="classic">
          <div
            className="border rounded-lg flex flex-col"
            style={{ height: "calc(100vh - 200px)", minHeight: "600px" }}
          >
            <JobEstimator />
          </div>
        </TabsContent>
      </Tabs>
    </main>
  )
}
