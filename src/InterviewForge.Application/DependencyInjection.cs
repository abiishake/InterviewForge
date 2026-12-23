using InterviewForge.Application.Admin;
using InterviewForge.Application.Content;
using InterviewForge.Application.Import;
using InterviewForge.Application.Plans;
using InterviewForge.Application.Progress;
using InterviewForge.Application.Resumes;
using Microsoft.Extensions.DependencyInjection;

namespace InterviewForge.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddSingleton<IClock, SystemClock>();
        services.AddScoped<AuditService>();
        services.AddScoped<UserAdminService>();
        services.AddScoped<ProgressQueries>();
        services.AddScoped<ContentService>();
        services.AddScoped<SearchService>();
        services.AddScoped<AlgorithmService>();
        services.AddScoped<ProgressService>();
        services.AddScoped<BuilderService>();
        services.AddScoped<BuilderJournal>();
        services.AddScoped<PlanService>();
        services.AddScoped<DashboardService>();
        services.AddScoped<IImportService, ImportService>();
        services.AddScoped<ResumeService>();
        services.AddScoped<MissingTopicService>();
        services.AddScoped<MissingTopicDigest>();
        return services;
    }
}
