"use client"

type MenuItem = {
  title: string;
  url: string;
  icon: React.ElementType;
  badge?: number;
}

import { Calendar, Home, Search, Settings, ChevronRight, User2Icon, LogOut } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import { useEffect, useState } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { open } = useSidebar()
  const [patientCount, setPatientCount] = useState<number>(0)

  useEffect(() => {
    const fetchPatientCount = async () => {
      try {
        const res = await fetch('/api/patients/count')
        if (res.ok) {
          const data = await res.json()
          setPatientCount(data.count)
        }
      } catch (error) {
        console.error('Error fetching patient count:', error)
      }
    }

    fetchPatientCount()
    // Set up an interval to refresh the count every minute
    const interval = setInterval(fetchPatientCount, 60000)
    return () => clearInterval(interval)
  }, [])

  const items: MenuItem[] = [
    {
      title: "Home",
      url: "/",
      icon: Home,
    },
    {
      title: "Patients",
      url: "/patient",
      icon: User2Icon,
      badge: patientCount || undefined,
    },
    {
      title: "Calendar",
      url: "/calendar",
      icon: Calendar,
    },
    {
      title: "Search",
      url: "/search",
      icon: Search,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings,
    },
  ]

  const handleNavigation = (url: string) => {
    router.push(url)
  }

  const handleLogout = () => {
    console.log("Logging out...")
    router.push("/login")
  }

  return (
    <Sidebar className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm">
      {/* Header */}
      <SidebarHeader className="border-b border-sidebar-border px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sidebar-primary hover:bg-sidebar-primary/90 text-sidebar-primary-foreground rounded-full flex items-center justify-center shadow-md transition-colors duration-200 cursor-pointer font-bold text-base">
            <img className="rounded-full w-10 h-10" src="https://res.cloudinary.com/dfbnggesn/image/upload/v1763190870/logo_laxlvz.png"/>
          </div>
          {open && (
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold text-sidebar-foreground truncate">Luna Skin</h1>
              <p className="text-xs text-sidebar-foreground/60 truncate mt-0.5">Healthcare Platform</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      {/* Navigation Content */}
      <SidebarContent className="px-4 py-6">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wide px-2 mb-4">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {items.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.url

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      onClick={() => handleNavigation(item.url)}
                      isActive={isActive}
                      tooltip={item.title}
                      className={`
                        w-full flex items-center gap-3 px-4 py-3 rounded-lg
                        transition-all duration-200 group relative
                        ${
                          isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/20"
                            : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                        }
                      `}
                    >
                      <Icon
                        className={`
                          w-5 h-5 shrink-0 transition-transform duration-200
                          ${isActive ? "scale-110" : "group-hover:scale-105"}
                        `}
                      />
                      {open && (
                        <>
                          <span className="font-medium flex-1 text-left text-sm">{item.title}</span>

                          {item.badge && (
                            <Badge
                              variant={isActive ? "secondary" : "default"}
                              className={`
                                px-2 py-0.5 rounded-full text-xs font-bold transition-colors duration-200
                                ${
                                  isActive
                                    ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground hover:bg-sidebar-primary-foreground/30"
                                    : "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                                }
                              `}
                            >
                              {item.badge}
                            </Badge>
                          )}

                          {isActive && (
                            <ChevronRight className="w-4 h-4 shrink-0 transition-transform duration-200" />
                          )}
                        </>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="px-4 py-5 border-t border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start p-0 h-auto hover:bg-transparent">
              <div className="bg-sidebar-accent rounded-lg p-3 w-full hover:bg-sidebar-accent/70 transition-colors duration-200 group">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 shrink-0 ring-2 ring-sidebar-primary/20">
                    <AvatarImage src="/placeholder.svg" alt="Dr. John Doe" />
                    <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground font-semibold text-sm">
                      SK
                    </AvatarFallback>
                  </Avatar>
                  {open && (
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm font-semibold text-sidebar-foreground truncate">Keerthika SK</p>
                      <p className="text-xs text-sidebar-foreground/60 truncate mt-0.5">lunaskin@gmail.com</p>
                    </div>
                  )}
                </div>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" side="top" sideOffset={8}>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <User2Icon className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
