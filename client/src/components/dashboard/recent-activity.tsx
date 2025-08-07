import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CloudUpload, User, Check, AlertTriangle } from "lucide-react";

export default function RecentActivity() {
  return (
    <div className="space-y-6">
      {/* Quick Upload */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="text-quick-upload-title">Quick Upload</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
               data-testid="dropzone-quick-upload">
            <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <CloudUpload className="text-primary text-xl w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-neutral-800 mb-2">
              Drop files here or click to browse
            </p>
            <p className="text-xs text-neutral-600">
              Support for PDF, DOC, MP4, and more
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="text-recent-activity-title">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3" data-testid="activity-item-1">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                <User className="text-blue-600 w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-neutral-800">
                  <span className="font-medium">New user</span> joined the platform
                </p>
                <p className="text-xs text-neutral-600 mt-1">2 hours ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3" data-testid="activity-item-2">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                <Check className="text-green-600 w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-neutral-800">
                  Resource <span className="font-medium">"AI Basics"</span> was approved
                </p>
                <p className="text-xs text-neutral-600 mt-1">5 hours ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3" data-testid="activity-item-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mt-0.5">
                <AlertTriangle className="text-orange-600 w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-neutral-800">
                  <span className="font-medium">5 students</span> requested course access
                </p>
                <p className="text-xs text-neutral-600 mt-1">1 day ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
