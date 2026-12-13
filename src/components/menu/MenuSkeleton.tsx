export function MenuSkeleton() {
  return (
    <div className="space-y-12" aria-busy="true" aria-label="Menukaart wordt geladen">
      {[0, 1].map((section) => (
        <div key={section} className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="qisir-skeleton h-7 w-48 rounded-lg" />
            <div className="qisir-skeleton h-5 w-12 rounded-full" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="overflow-hidden rounded-3xl border border-[#E8E4D9] bg-white"
              >
                <div className="qisir-skeleton aspect-[16/10] w-full" />
                <div className="space-y-3 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="qisir-skeleton h-6 w-3/4 rounded-md" />
                    <div className="qisir-skeleton h-6 w-16 rounded-full" />
                  </div>
                  <div className="qisir-skeleton h-4 w-full rounded-md" />
                  <div className="qisir-skeleton h-4 w-5/6 rounded-md" />
                  <div className="flex gap-2 pt-3">
                    <div className="qisir-skeleton h-5 w-16 rounded-full" />
                    <div className="qisir-skeleton h-5 w-14 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
