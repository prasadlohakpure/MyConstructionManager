import React, { useState } from "react";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { CardContent } from "@/components/ui";
import { CardHeader } from "@/components/ui";
import { CardTitle } from "@/components/ui";
import { Badge } from "@/components/ui";
import { Separator } from "@/components/ui";
import { Input } from "@/components/ui";
import { Label } from "@/components/ui";
import { Select } from "@/components/ui";

export default function RoleBasedAccess() {
  const [users, setUsers] = useState([
    { id: 1, name: "Rajesh Kumar", role: "Owner", projects: ["PROJ-001", "PROJ-002"], email: "rajesh@example.com" },
    { id: 2, name: "Sita Sharma", role: "Project Manager", projectId: "PROJ-001", email: "sita@example.com" },
    { id: 3, name: "Amit Singh", role: "Site Engineer", projectId: "PROJ-001", email: "amit@example.com" },
    { id: 4, name: "Priya Gupta", role: "Accountant", subcontractor: "ABC Constructions", email: "priya@example.com" },
  ]);

  const [editingUser, setEditingUser] = useState(null);
  const [editData, setEditData] = useState({});

  const roles = ["Owner", "Project Manager", "Site Engineer", "Accountant"];

  const updateUserRole = (userId, role) => {
    setUsers(users.map((u) => (u.id === userId ? { ...u, role } : u)));
  };

  const addProjectToUser = (userId, projectId) => {
    setUsers((users) =>
      users.map((u) => {
        if (u.id === userId) {
          const projects = u.projects || [];
          if (!projects.includes(projectId)) {
            return { ...u, projects: [...projects, projectId] };
          }
        }
        return u;
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            Role-Based Access Control
          </h1>
          <p className="text-sm text-muted-foreground">
            US-8.2 — Role-Based Access (GA, Must)
          </p>
        </div>
        <Button variant="outline" size="sm">
          Add User
        </Button>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">{users.length}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              👥
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                {users.filter((u) => u.role === "Owner").length}
              </p>
              <p className="text-xs text-muted-foreground">Owners</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              👑
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                {users.filter((u) => u.role === "Site Engineer").length}
              </p>
              <p className="text-xs text-muted-foreground">Site Engineers</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
              👷
            </div>
          </div>
        </Card>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b bg-muted/50 text-sm font-medium">
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3 text-center">Role</th>
              <th className="px-4 py-3 text-center">Projects</th>
              <th className="px-4 py-3 text-center">Email</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b hover:bg-muted/50">
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3 text-center">
                  <Select
                    value={user.role}
                    onValueChange={(e) => updateUserRole(user.id, e.target.value)}
                    className="w-full"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="px-4 py-3 text-center">
                  {user.projects ? user.projects.join(", ") : user.projectId || "-"}
                </td>
                <td className="px-4 py-3 text-center">{user.email}</td>
                <td className="px-4 py-3 text-center">
                  <Button
                    type="button"
                    onClick={() => {
                      setEditingUser(user.id);
                      setEditData({ ...user });
                    }}
                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingUser && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-bold">
              Edit User: {editingUser.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name</Label>
                <Input
                  id="edit-name"
                  type="text"
                  value={editData.name || ""}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select
                  id="edit-role"
                  value={editData.role}
                  onValueChange={(e) => setEditData({ ...editData, role: e.target.value })}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-projects">Projects</Label>
                <Select
                  id="edit-projects"
                  multiple
                  value={editData.projects || []}
                  onValueChange={(e) =>
                    setEditData({
                      ...editData,
                      projects: Array.from(e.target.selectedOptions, (opt) => opt.value),
                    })
                  }
                >
                  {["PROJ-001", "PROJ-002", "PROJ-003"].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editData.email || ""}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={() => {
                  setUsers(users.map((u) =>
                    u.id === editingUser.id ? { ...u, ...editData } : u
                  ));
                  setEditingUser(null);
                }}
                className="w-full"
              >
                Save Changes
              </Button>
              <Button
                type="button"
                onClick={() => setEditingUser(null)}
                variant="outline"
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
