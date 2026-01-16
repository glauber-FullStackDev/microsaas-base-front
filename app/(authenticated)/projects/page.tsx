"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Calendar,
  Users,
  Clock,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

interface Project {
  id: string;
  name: string;
  description: string;
  status: "active" | "completed" | "paused";
  progress: number;
  members: number;
  dueDate: string;
  color: string;
}

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [projects] = useState<Project[]>([
    {
      id: "1",
      name: "E-commerce Platform",
      description: "Modern e-commerce solution with advanced features",
      status: "active",
      progress: 75,
      members: 5,
      dueDate: "2024-02-15",
      color: "bg-blue-500",
    },
    {
      id: "2",
      name: "Mobile App Development",
      description: "Cross-platform mobile application",
      status: "active",
      progress: 45,
      members: 3,
      dueDate: "2024-03-01",
      color: "bg-green-500",
    },
    {
      id: "3",
      name: "AI Dashboard",
      description: "Analytics dashboard with AI insights",
      status: "paused",
      progress: 60,
      members: 4,
      dueDate: "2024-01-30",
      color: "bg-purple-500",
    },
    {
      id: "4",
      name: "Customer Portal",
      description: "Self-service customer support portal",
      status: "completed",
      progress: 100,
      members: 2,
      dueDate: "2024-01-10",
      color: "bg-orange-500",
    },
  ]);

  const filteredProjects = projects.filter(
    (project) =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: Project["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "paused":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusLabel = (status: Project["status"]) => {
    switch (status) {
      case "active":
        return "Ativo";
      case "completed":
        return "Concluído";
      case "paused":
        return "Pausado";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Projetos</h1>
          <p className="text-muted-foreground">
            Gerencie e acompanhe todos os seus projetos
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Novo Projeto
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar projetos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4 mr-2" />
          Filtros
        </Button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all group"
          >
            {/* Project Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${project.color}`} />
                <div>
                  <h3 className="font-semibold text-lg">{project.name}</h3>
                  <span
                    className={`inline-block px-2 py-1 text-xs rounded-full border ${getStatusColor(
                      project.status
                    )}`}
                  >
                    {getStatusLabel(project.status)}
                  </span>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </div>

            {/* Project Description */}
            <p className="text-sm text-muted-foreground mb-4">
              {project.description}
            </p>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progresso</span>
                <span className="font-medium">{project.progress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            {/* Project Stats */}
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{project.members} membros</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(project.dueDate).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Action Button */}
            <Link href={`/projects/${project.id}`}>
              <Button
                variant="ghost"
                className="w-full justify-between group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
              >
                Ver Projeto
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold mb-2">Nenhum projeto encontrado</h3>
          <p className="text-muted-foreground mb-4">
            Não encontramos projetos que correspondam à sua busca.
          </p>
          <Button variant="outline" onClick={() => setSearchQuery("")}>
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  );
}
