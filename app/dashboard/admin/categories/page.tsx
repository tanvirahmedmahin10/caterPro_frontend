import { CategoryManagement } from "@/features/categories/category-management"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "Categories | CaterPro" }

export default function CategoriesPage() {
  return (
    <DashboardPage role="ADMIN">
      <CategoryManagement />
    </DashboardPage>
  )
}
