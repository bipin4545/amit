
import React from 'react';
import Header from '@/components/Header';
import { Badge } from '@/components/ui/badge';
import { Calendar, Plus, Bug, Zap } from 'lucide-react';

const Changelog = () => {
  const releases = [
    {
      version: "2.1.0",
      date: "2024-01-25",
      type: "major",
      changes: [
        { type: "feature", text: "Added advanced story customization options" },
        { type: "feature", text: "New romance trope categories" },
        { type: "improvement", text: "Enhanced story generation AI model" },
        { type: "fix", text: "Fixed story saving issues on mobile devices" }
      ]
    },
    {
      version: "2.0.1",
      date: "2024-01-20",
      type: "patch",
      changes: [
        { type: "fix", text: "Resolved authentication timeout issues" },
        { type: "fix", text: "Fixed story preview formatting" },
        { type: "improvement", text: "Improved loading performance" }
      ]
    },
    {
      version: "2.0.0",
      date: "2024-01-15",
      type: "major",
      changes: [
        { type: "feature", text: "Complete UI redesign" },
        { type: "feature", text: "New user dashboard" },
        { type: "feature", text: "Story library and bookmarks" },
        { type: "feature", text: "Enhanced mobile experience" },
        { type: "improvement", text: "Faster story generation" }
      ]
    }
  ];

  const getChangeIcon = (type: string) => {
    switch (type) {
      case 'feature':
        return <Plus className="h-4 w-4 text-green-500" />;
      case 'fix':
        return <Bug className="h-4 w-4 text-red-500" />;
      case 'improvement':
        return <Zap className="h-4 w-4 text-blue-500" />;
      default:
        return <Plus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getVersionBadge = (type: string) => {
    const variants = {
      major: "destructive",
      minor: "default",
      patch: "secondary"
    };
    return variants[type as keyof typeof variants] || "secondary";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">Changelog</h1>
            <p className="text-muted-foreground text-lg">
              Stay updated with the latest features and improvements
            </p>
          </div>

          <div className="space-y-8">
            {releases.map((release) => (
              <div key={release.version} className="bg-card border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-semibold">v{release.version}</h2>
                    <Badge variant={getVersionBadge(release.type) as any}>
                      {release.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">{new Date(release.date).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {release.changes.map((change, index) => (
                    <div key={index} className="flex items-start gap-3">
                      {getChangeIcon(change.type)}
                      <span className="text-sm">{change.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Changelog;
