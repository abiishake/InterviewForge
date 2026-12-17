# TOPIC --- ASP.NET Core configuration - cache
**topic_id:** `case-config-cache`
**priority:** `Strong`

## case-config-cache-001 --- MemoryCacheEntryOptions.Priority

**question_id:** `case-config-cache-001`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MemoryCacheEntryOptions.Priority` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MemoryCacheEntryOptions.Priority` is `Normal` (type `CacheItemPriority`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Caching.Memory.MemoryCacheEntryOptions();
Console.WriteLine(baseline.Priority);
// Observed on .NET 10: Normal
```

Compare `Priority` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [MemoryCacheEntryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.caching.memory.memorycacheentryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MemoryCacheEntryOptions, Priority, configuration`

**Follow-ups:**

- Which registration supplies MemoryCacheEntryOptions in your application?
- How could you detect a change to Priority before deploying an upgrade?

## case-config-cache-002 --- MemoryCacheOptions.ExpirationScanFrequency

**question_id:** `case-config-cache-002`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MemoryCacheOptions.ExpirationScanFrequency` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MemoryCacheOptions.ExpirationScanFrequency` is `00:01:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Caching.Memory.MemoryCacheOptions();
Console.WriteLine(baseline.ExpirationScanFrequency);
// Observed on .NET 10: 00:01:00
```

Compare `ExpirationScanFrequency` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [MemoryCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.caching.memory.memorycacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MemoryCacheOptions, ExpirationScanFrequency, configuration`

**Follow-ups:**

- Which registration supplies MemoryCacheOptions in your application?
- How could you detect a change to ExpirationScanFrequency before deploying an upgrade?

## case-config-cache-003 --- MemoryCacheOptions.CompactionPercentage

**question_id:** `case-config-cache-003`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MemoryCacheOptions.CompactionPercentage` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MemoryCacheOptions.CompactionPercentage` is `0.05` (type `Double`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Caching.Memory.MemoryCacheOptions();
Console.WriteLine(baseline.CompactionPercentage);
// Observed on .NET 10: 0.05
```

Compare `CompactionPercentage` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [MemoryCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.caching.memory.memorycacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MemoryCacheOptions, CompactionPercentage, configuration`

**Follow-ups:**

- Which registration supplies MemoryCacheOptions in your application?
- How could you detect a change to CompactionPercentage before deploying an upgrade?

## case-config-cache-004 --- MemoryCacheOptions.TrackLinkedCacheEntries

**question_id:** `case-config-cache-004`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MemoryCacheOptions.TrackLinkedCacheEntries` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MemoryCacheOptions.TrackLinkedCacheEntries` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Caching.Memory.MemoryCacheOptions();
Console.WriteLine(baseline.TrackLinkedCacheEntries);
// Observed on .NET 10: False
```

Compare `TrackLinkedCacheEntries` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [MemoryCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.caching.memory.memorycacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MemoryCacheOptions, TrackLinkedCacheEntries, configuration`

**Follow-ups:**

- Which registration supplies MemoryCacheOptions in your application?
- How could you detect a change to TrackLinkedCacheEntries before deploying an upgrade?

## case-config-cache-005 --- MemoryCacheOptions.TrackStatistics

**question_id:** `case-config-cache-005`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MemoryCacheOptions.TrackStatistics` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MemoryCacheOptions.TrackStatistics` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Caching.Memory.MemoryCacheOptions();
Console.WriteLine(baseline.TrackStatistics);
// Observed on .NET 10: False
```

Compare `TrackStatistics` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [MemoryCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.caching.memory.memorycacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MemoryCacheOptions, TrackStatistics, configuration`

**Follow-ups:**

- Which registration supplies MemoryCacheOptions in your application?
- How could you detect a change to TrackStatistics before deploying an upgrade?

## case-config-cache-006 --- ResponseCompressionOptions.EnableForHttps

**question_id:** `case-config-cache-006`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ResponseCompressionOptions.EnableForHttps` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ResponseCompressionOptions.EnableForHttps` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.ResponseCompression.ResponseCompressionOptions();
Console.WriteLine(baseline.EnableForHttps);
// Observed on .NET 10: False
```

Compare `EnableForHttps` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [ResponseCompressionOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.responsecompression.responsecompressionoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ResponseCompressionOptions, EnableForHttps, configuration`

**Follow-ups:**

- Which registration supplies ResponseCompressionOptions in your application?
- How could you detect a change to EnableForHttps before deploying an upgrade?

## case-config-cache-007 --- OutputCacheOptions.SizeLimit

**question_id:** `case-config-cache-007`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `OutputCacheOptions.SizeLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `OutputCacheOptions.SizeLimit` is `104857600` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.OutputCaching.OutputCacheOptions();
Console.WriteLine(baseline.SizeLimit);
// Observed on .NET 10: 104857600
```

Compare `SizeLimit` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [OutputCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.outputcaching.outputcacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `OutputCacheOptions, SizeLimit, configuration`

**Follow-ups:**

- Which registration supplies OutputCacheOptions in your application?
- How could you detect a change to SizeLimit before deploying an upgrade?

## case-config-cache-008 --- OutputCacheOptions.MaximumBodySize

**question_id:** `case-config-cache-008`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `OutputCacheOptions.MaximumBodySize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `OutputCacheOptions.MaximumBodySize` is `67108864` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.OutputCaching.OutputCacheOptions();
Console.WriteLine(baseline.MaximumBodySize);
// Observed on .NET 10: 67108864
```

Compare `MaximumBodySize` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [OutputCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.outputcaching.outputcacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `OutputCacheOptions, MaximumBodySize, configuration`

**Follow-ups:**

- Which registration supplies OutputCacheOptions in your application?
- How could you detect a change to MaximumBodySize before deploying an upgrade?

## case-config-cache-009 --- OutputCacheOptions.DefaultExpirationTimeSpan

**question_id:** `case-config-cache-009`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `OutputCacheOptions.DefaultExpirationTimeSpan` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `OutputCacheOptions.DefaultExpirationTimeSpan` is `00:01:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.OutputCaching.OutputCacheOptions();
Console.WriteLine(baseline.DefaultExpirationTimeSpan);
// Observed on .NET 10: 00:01:00
```

Compare `DefaultExpirationTimeSpan` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [OutputCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.outputcaching.outputcacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `OutputCacheOptions, DefaultExpirationTimeSpan, configuration`

**Follow-ups:**

- Which registration supplies OutputCacheOptions in your application?
- How could you detect a change to DefaultExpirationTimeSpan before deploying an upgrade?

## case-config-cache-010 --- OutputCacheOptions.UseCaseSensitivePaths

**question_id:** `case-config-cache-010`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `OutputCacheOptions.UseCaseSensitivePaths` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `OutputCacheOptions.UseCaseSensitivePaths` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.OutputCaching.OutputCacheOptions();
Console.WriteLine(baseline.UseCaseSensitivePaths);
// Observed on .NET 10: False
```

Compare `UseCaseSensitivePaths` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [OutputCacheOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.outputcaching.outputcacheoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `OutputCacheOptions, UseCaseSensitivePaths, configuration`

**Follow-ups:**

- Which registration supplies OutputCacheOptions in your application?
- How could you detect a change to UseCaseSensitivePaths before deploying an upgrade?

## case-config-cache-011 --- ResponseCachingOptions.SizeLimit

**question_id:** `case-config-cache-011`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ResponseCachingOptions.SizeLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ResponseCachingOptions.SizeLimit` is `104857600` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.ResponseCaching.ResponseCachingOptions();
Console.WriteLine(baseline.SizeLimit);
// Observed on .NET 10: 104857600
```

Compare `SizeLimit` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [ResponseCachingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.responsecaching.responsecachingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ResponseCachingOptions, SizeLimit, configuration`

**Follow-ups:**

- Which registration supplies ResponseCachingOptions in your application?
- How could you detect a change to SizeLimit before deploying an upgrade?

## case-config-cache-012 --- ResponseCachingOptions.MaximumBodySize

**question_id:** `case-config-cache-012`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ResponseCachingOptions.MaximumBodySize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ResponseCachingOptions.MaximumBodySize` is `67108864` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.ResponseCaching.ResponseCachingOptions();
Console.WriteLine(baseline.MaximumBodySize);
// Observed on .NET 10: 67108864
```

Compare `MaximumBodySize` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [ResponseCachingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.responsecaching.responsecachingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ResponseCachingOptions, MaximumBodySize, configuration`

**Follow-ups:**

- Which registration supplies ResponseCachingOptions in your application?
- How could you detect a change to MaximumBodySize before deploying an upgrade?

## case-config-cache-013 --- ResponseCachingOptions.UseCaseSensitivePaths

**question_id:** `case-config-cache-013`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ResponseCachingOptions.UseCaseSensitivePaths` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ResponseCachingOptions.UseCaseSensitivePaths` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.ResponseCaching.ResponseCachingOptions();
Console.WriteLine(baseline.UseCaseSensitivePaths);
// Observed on .NET 10: False
```

Compare `UseCaseSensitivePaths` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [ResponseCachingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.responsecaching.responsecachingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ResponseCachingOptions, UseCaseSensitivePaths, configuration`

**Follow-ups:**

- Which registration supplies ResponseCachingOptions in your application?
- How could you detect a change to UseCaseSensitivePaths before deploying an upgrade?

## case-config-cache-014 --- SessionOptions.IdleTimeout

**question_id:** `case-config-cache-014`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SessionOptions.IdleTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SessionOptions.IdleTimeout` is `00:20:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.SessionOptions();
Console.WriteLine(baseline.IdleTimeout);
// Observed on .NET 10: 00:20:00
```

Compare `IdleTimeout` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [SessionOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.sessionoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SessionOptions, IdleTimeout, configuration`

**Follow-ups:**

- Which registration supplies SessionOptions in your application?
- How could you detect a change to IdleTimeout before deploying an upgrade?

## case-config-cache-015 --- SessionOptions.IOTimeout

**question_id:** `case-config-cache-015`\
**topic_id:** `case-config-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SessionOptions.IOTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SessionOptions.IOTimeout` is `00:01:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.SessionOptions();
Console.WriteLine(baseline.IOTimeout);
// Observed on .NET 10: 00:01:00
```

Compare `IOTimeout` on the instance actually consumed by the service. Compare a cold request with a repeated request using the same headers. Record status, headers and body size so a change at a proxy is distinguishable from an application change.

**Official documentation**

- [SessionOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.sessionoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SessionOptions, IOTimeout, configuration`

**Follow-ups:**

- Which registration supplies SessionOptions in your application?
- How could you detect a change to IOTimeout before deploying an upgrade?


## case-config-cache-incident-01 --- A popular entry never refreshes

**question_id:** `case-config-cache-incident-01`\
**topic_id:** `case-config-cache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A popular entry never refreshes. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
entry.SlidingExpiration=TimeSpan.FromMinutes(5);
```

**Answer**

Frequent reads keep extending the idle timeout. Add a maximum lifetime for cached data.

**Real-world example**

```text
entry.AbsoluteExpirationRelativeToNow=TimeSpan.FromHours(1);
```

**Regression check** — Simulate reads every minute and verify expiry after an hour. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [MemoryCacheEntryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.caching.memory.memorycacheentryoptions)

**Keywords:** `ASP.NET Core configuration - cache, scenario, never, refreshes`

**Follow-ups:**

- What changes if several callers miss at the same instant?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET Core configuration - accounts
**topic_id:** `case-config-accounts`
**priority:** `Strong`

## case-config-accounts-001 --- RemoteAuthenticationOptions.BackchannelTimeout

**question_id:** `case-config-accounts-001`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RemoteAuthenticationOptions.BackchannelTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RemoteAuthenticationOptions.BackchannelTimeout` is `00:01:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.RemoteAuthenticationOptions();
Console.WriteLine(baseline.BackchannelTimeout);
// Observed on .NET 10: 00:01:00
```

Compare `BackchannelTimeout` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [RemoteAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.remoteauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RemoteAuthenticationOptions, BackchannelTimeout, configuration`

**Follow-ups:**

- Which registration supplies RemoteAuthenticationOptions in your application?
- How could you detect a change to BackchannelTimeout before deploying an upgrade?

## case-config-accounts-002 --- RemoteAuthenticationOptions.ReturnUrlParameter

**question_id:** `case-config-accounts-002`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RemoteAuthenticationOptions.ReturnUrlParameter` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RemoteAuthenticationOptions.ReturnUrlParameter` is `ReturnUrl` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.RemoteAuthenticationOptions();
Console.WriteLine(baseline.ReturnUrlParameter);
// Observed on .NET 10: ReturnUrl
```

Compare `ReturnUrlParameter` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [RemoteAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.remoteauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RemoteAuthenticationOptions, ReturnUrlParameter, configuration`

**Follow-ups:**

- Which registration supplies RemoteAuthenticationOptions in your application?
- How could you detect a change to ReturnUrlParameter before deploying an upgrade?

## case-config-accounts-003 --- RemoteAuthenticationOptions.RemoteAuthenticationTimeout

**question_id:** `case-config-accounts-003`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RemoteAuthenticationOptions.RemoteAuthenticationTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RemoteAuthenticationOptions.RemoteAuthenticationTimeout` is `00:15:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.RemoteAuthenticationOptions();
Console.WriteLine(baseline.RemoteAuthenticationTimeout);
// Observed on .NET 10: 00:15:00
```

Compare `RemoteAuthenticationTimeout` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [RemoteAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.remoteauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RemoteAuthenticationOptions, RemoteAuthenticationTimeout, configuration`

**Follow-ups:**

- Which registration supplies RemoteAuthenticationOptions in your application?
- How could you detect a change to RemoteAuthenticationTimeout before deploying an upgrade?

## case-config-accounts-004 --- RemoteAuthenticationOptions.SaveTokens

**question_id:** `case-config-accounts-004`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RemoteAuthenticationOptions.SaveTokens` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RemoteAuthenticationOptions.SaveTokens` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.RemoteAuthenticationOptions();
Console.WriteLine(baseline.SaveTokens);
// Observed on .NET 10: False
```

Compare `SaveTokens` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [RemoteAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.remoteauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RemoteAuthenticationOptions, SaveTokens, configuration`

**Follow-ups:**

- Which registration supplies RemoteAuthenticationOptions in your application?
- How could you detect a change to SaveTokens before deploying an upgrade?

## case-config-accounts-005 --- BearerTokenOptions.BearerTokenExpiration

**question_id:** `case-config-accounts-005`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `BearerTokenOptions.BearerTokenExpiration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `BearerTokenOptions.BearerTokenExpiration` is `01:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.BearerToken.BearerTokenOptions();
Console.WriteLine(baseline.BearerTokenExpiration);
// Observed on .NET 10: 01:00:00
```

Compare `BearerTokenExpiration` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [BearerTokenOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.bearertoken.bearertokenoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `BearerTokenOptions, BearerTokenExpiration, configuration`

**Follow-ups:**

- Which registration supplies BearerTokenOptions in your application?
- How could you detect a change to BearerTokenExpiration before deploying an upgrade?

## case-config-accounts-006 --- BearerTokenOptions.RefreshTokenExpiration

**question_id:** `case-config-accounts-006`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `BearerTokenOptions.RefreshTokenExpiration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `BearerTokenOptions.RefreshTokenExpiration` is `14.00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.BearerToken.BearerTokenOptions();
Console.WriteLine(baseline.RefreshTokenExpiration);
// Observed on .NET 10: 14.00:00:00
```

Compare `RefreshTokenExpiration` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [BearerTokenOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.bearertoken.bearertokenoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `BearerTokenOptions, RefreshTokenExpiration, configuration`

**Follow-ups:**

- Which registration supplies BearerTokenOptions in your application?
- How could you detect a change to RefreshTokenExpiration before deploying an upgrade?

## case-config-accounts-007 --- AntiforgeryOptions.FormFieldName

**question_id:** `case-config-accounts-007`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `AntiforgeryOptions.FormFieldName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `AntiforgeryOptions.FormFieldName` is `__RequestVerificationToken` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Antiforgery.AntiforgeryOptions();
Console.WriteLine(baseline.FormFieldName);
// Observed on .NET 10: __RequestVerificationToken
```

Compare `FormFieldName` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [AntiforgeryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.antiforgery.antiforgeryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `AntiforgeryOptions, FormFieldName, configuration`

**Follow-ups:**

- Which registration supplies AntiforgeryOptions in your application?
- How could you detect a change to FormFieldName before deploying an upgrade?

## case-config-accounts-008 --- AntiforgeryOptions.HeaderName

**question_id:** `case-config-accounts-008`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `AntiforgeryOptions.HeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `AntiforgeryOptions.HeaderName` is `RequestVerificationToken` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Antiforgery.AntiforgeryOptions();
Console.WriteLine(baseline.HeaderName);
// Observed on .NET 10: RequestVerificationToken
```

Compare `HeaderName` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [AntiforgeryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.antiforgery.antiforgeryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `AntiforgeryOptions, HeaderName, configuration`

**Follow-ups:**

- Which registration supplies AntiforgeryOptions in your application?
- How could you detect a change to HeaderName before deploying an upgrade?

## case-config-accounts-009 --- AntiforgeryOptions.SuppressXFrameOptionsHeader

**question_id:** `case-config-accounts-009`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `AntiforgeryOptions.SuppressXFrameOptionsHeader` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `AntiforgeryOptions.SuppressXFrameOptionsHeader` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Antiforgery.AntiforgeryOptions();
Console.WriteLine(baseline.SuppressXFrameOptionsHeader);
// Observed on .NET 10: False
```

Compare `SuppressXFrameOptionsHeader` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [AntiforgeryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.antiforgery.antiforgeryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `AntiforgeryOptions, SuppressXFrameOptionsHeader, configuration`

**Follow-ups:**

- Which registration supplies AntiforgeryOptions in your application?
- How could you detect a change to SuppressXFrameOptionsHeader before deploying an upgrade?

## case-config-accounts-010 --- AntiforgeryOptions.SuppressReadingTokenFromFormBody

**question_id:** `case-config-accounts-010`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `AntiforgeryOptions.SuppressReadingTokenFromFormBody` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `AntiforgeryOptions.SuppressReadingTokenFromFormBody` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Antiforgery.AntiforgeryOptions();
Console.WriteLine(baseline.SuppressReadingTokenFromFormBody);
// Observed on .NET 10: False
```

Compare `SuppressReadingTokenFromFormBody` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [AntiforgeryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.antiforgery.antiforgeryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `AntiforgeryOptions, SuppressReadingTokenFromFormBody, configuration`

**Follow-ups:**

- Which registration supplies AntiforgeryOptions in your application?
- How could you detect a change to SuppressReadingTokenFromFormBody before deploying an upgrade?

## case-config-accounts-011 --- OAuthOptions.UsePkce

**question_id:** `case-config-accounts-011`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `OAuthOptions.UsePkce` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `OAuthOptions.UsePkce` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.OAuth.OAuthOptions();
Console.WriteLine(baseline.UsePkce);
// Observed on .NET 10: False
```

Compare `UsePkce` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [OAuthOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.oauth.oauthoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `OAuthOptions, UsePkce, configuration`

**Follow-ups:**

- Which registration supplies OAuthOptions in your application?
- How could you detect a change to UsePkce before deploying an upgrade?

## case-config-accounts-012 --- AuthenticationOptions.RequireAuthenticatedSignIn

**question_id:** `case-config-accounts-012`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `AuthenticationOptions.RequireAuthenticatedSignIn` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `AuthenticationOptions.RequireAuthenticatedSignIn` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.AuthenticationOptions();
Console.WriteLine(baseline.RequireAuthenticatedSignIn);
// Observed on .NET 10: True
```

Compare `RequireAuthenticatedSignIn` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [AuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.authenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `AuthenticationOptions, RequireAuthenticatedSignIn, configuration`

**Follow-ups:**

- Which registration supplies AuthenticationOptions in your application?
- How could you detect a change to RequireAuthenticatedSignIn before deploying an upgrade?

## case-config-accounts-013 --- CookieAuthenticationOptions.SlidingExpiration

**question_id:** `case-config-accounts-013`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieAuthenticationOptions.SlidingExpiration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieAuthenticationOptions.SlidingExpiration` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.Cookies.CookieAuthenticationOptions();
Console.WriteLine(baseline.SlidingExpiration);
// Observed on .NET 10: True
```

Compare `SlidingExpiration` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [CookieAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.cookies.cookieauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieAuthenticationOptions, SlidingExpiration, configuration`

**Follow-ups:**

- Which registration supplies CookieAuthenticationOptions in your application?
- How could you detect a change to SlidingExpiration before deploying an upgrade?

## case-config-accounts-014 --- CookieAuthenticationOptions.ReturnUrlParameter

**question_id:** `case-config-accounts-014`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieAuthenticationOptions.ReturnUrlParameter` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieAuthenticationOptions.ReturnUrlParameter` is `ReturnUrl` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.Cookies.CookieAuthenticationOptions();
Console.WriteLine(baseline.ReturnUrlParameter);
// Observed on .NET 10: ReturnUrl
```

Compare `ReturnUrlParameter` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [CookieAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.cookies.cookieauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieAuthenticationOptions, ReturnUrlParameter, configuration`

**Follow-ups:**

- Which registration supplies CookieAuthenticationOptions in your application?
- How could you detect a change to ReturnUrlParameter before deploying an upgrade?

## case-config-accounts-015 --- CookieAuthenticationOptions.ExpireTimeSpan

**question_id:** `case-config-accounts-015`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieAuthenticationOptions.ExpireTimeSpan` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieAuthenticationOptions.ExpireTimeSpan` is `14.00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authentication.Cookies.CookieAuthenticationOptions();
Console.WriteLine(baseline.ExpireTimeSpan);
// Observed on .NET 10: 14.00:00:00
```

Compare `ExpireTimeSpan` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [CookieAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.cookies.cookieauthenticationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieAuthenticationOptions, ExpireTimeSpan, configuration`

**Follow-ups:**

- Which registration supplies CookieAuthenticationOptions in your application?
- How could you detect a change to ExpireTimeSpan before deploying an upgrade?

## case-config-accounts-016 --- CorsOptions.DefaultPolicyName

**question_id:** `case-config-accounts-016`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CorsOptions.DefaultPolicyName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CorsOptions.DefaultPolicyName` is `__DefaultCorsPolicy` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Cors.Infrastructure.CorsOptions();
Console.WriteLine(baseline.DefaultPolicyName);
// Observed on .NET 10: __DefaultCorsPolicy
```

Compare `DefaultPolicyName` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [CorsOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.cors.infrastructure.corsoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CorsOptions, DefaultPolicyName, configuration`

**Follow-ups:**

- Which registration supplies CorsOptions in your application?
- How could you detect a change to DefaultPolicyName before deploying an upgrade?

## case-config-accounts-017 --- AuthorizationOptions.InvokeHandlersAfterFailure

**question_id:** `case-config-accounts-017`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `AuthorizationOptions.InvokeHandlersAfterFailure` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `AuthorizationOptions.InvokeHandlersAfterFailure` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Authorization.AuthorizationOptions();
Console.WriteLine(baseline.InvokeHandlersAfterFailure);
// Observed on .NET 10: True
```

Compare `InvokeHandlersAfterFailure` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [AuthorizationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authorization.authorizationoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `AuthorizationOptions, InvokeHandlersAfterFailure, configuration`

**Follow-ups:**

- Which registration supplies AuthorizationOptions in your application?
- How could you detect a change to InvokeHandlersAfterFailure before deploying an upgrade?

## case-config-accounts-018 --- IdentityPasskeyOptions.AuthenticatorTimeout

**question_id:** `case-config-accounts-018`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `IdentityPasskeyOptions.AuthenticatorTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `IdentityPasskeyOptions.AuthenticatorTimeout` is `00:05:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.IdentityPasskeyOptions();
Console.WriteLine(baseline.AuthenticatorTimeout);
// Observed on .NET 10: 00:05:00
```

Compare `AuthenticatorTimeout` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [IdentityPasskeyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.identitypasskeyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `IdentityPasskeyOptions, AuthenticatorTimeout, configuration`

**Follow-ups:**

- Which registration supplies IdentityPasskeyOptions in your application?
- How could you detect a change to AuthenticatorTimeout before deploying an upgrade?

## case-config-accounts-019 --- IdentityPasskeyOptions.ChallengeSize

**question_id:** `case-config-accounts-019`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `IdentityPasskeyOptions.ChallengeSize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `IdentityPasskeyOptions.ChallengeSize` is `32` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.IdentityPasskeyOptions();
Console.WriteLine(baseline.ChallengeSize);
// Observed on .NET 10: 32
```

Compare `ChallengeSize` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [IdentityPasskeyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.identitypasskeyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `IdentityPasskeyOptions, ChallengeSize, configuration`

**Follow-ups:**

- Which registration supplies IdentityPasskeyOptions in your application?
- How could you detect a change to ChallengeSize before deploying an upgrade?

## case-config-accounts-020 --- IdentityPasskeyOptions.UserVerificationRequirement

**question_id:** `case-config-accounts-020`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `IdentityPasskeyOptions.UserVerificationRequirement` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `IdentityPasskeyOptions.UserVerificationRequirement` is `required` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.IdentityPasskeyOptions();
Console.WriteLine(baseline.UserVerificationRequirement);
// Observed on .NET 10: required
```

Compare `UserVerificationRequirement` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [IdentityPasskeyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.identitypasskeyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `IdentityPasskeyOptions, UserVerificationRequirement, configuration`

**Follow-ups:**

- Which registration supplies IdentityPasskeyOptions in your application?
- How could you detect a change to UserVerificationRequirement before deploying an upgrade?

## case-config-accounts-021 --- IdentityPasskeyOptions.ResidentKeyRequirement

**question_id:** `case-config-accounts-021`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `IdentityPasskeyOptions.ResidentKeyRequirement` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `IdentityPasskeyOptions.ResidentKeyRequirement` is `preferred` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.IdentityPasskeyOptions();
Console.WriteLine(baseline.ResidentKeyRequirement);
// Observed on .NET 10: preferred
```

Compare `ResidentKeyRequirement` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [IdentityPasskeyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.identitypasskeyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `IdentityPasskeyOptions, ResidentKeyRequirement, configuration`

**Follow-ups:**

- Which registration supplies IdentityPasskeyOptions in your application?
- How could you detect a change to ResidentKeyRequirement before deploying an upgrade?

## case-config-accounts-022 --- SecurityStampValidatorOptions.ValidationInterval

**question_id:** `case-config-accounts-022`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SecurityStampValidatorOptions.ValidationInterval` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SecurityStampValidatorOptions.ValidationInterval` is `00:30:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.SecurityStampValidatorOptions();
Console.WriteLine(baseline.ValidationInterval);
// Observed on .NET 10: 00:30:00
```

Compare `ValidationInterval` on the instance actually consumed by the service. Use a test account and capture both an accepted and a rejected request. Check the scheme or policy selected for that endpoint before attributing a result to a global setting.

**Official documentation**

- [SecurityStampValidatorOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.securitystampvalidatoroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SecurityStampValidatorOptions, ValidationInterval, configuration`

**Follow-ups:**

- Which registration supplies SecurityStampValidatorOptions in your application?
- How could you detect a change to ValidationInterval before deploying an upgrade?


## case-config-accounts-incident-01 --- Sign-in cookies exceed proxy limits

**question_id:** `case-config-accounts-incident-01`\
**topic_id:** `case-config-accounts`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Sign-in cookies exceed proxy limits. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
options.SaveTokens=true;
```

**Answer**

Remote tokens enlarge the authentication ticket stored in the cookie. Disable token persistence if downstream access is unnecessary.

**Real-world example**

```text
options.SaveTokens=false;
```

**Regression check** — Compare Set-Cookie size and verify sign-in still works. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [CookieAuthenticationOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.cookies.cookieauthenticationoptions)

**Keywords:** `ASP.NET Core configuration - accounts, scenario, proxy, limits`

**Follow-ups:**

- What changes if downstream calls still require a refresh token?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET Core configuration - hosting
**topic_id:** `case-config-hosting`
**priority:** `Strong`

## case-config-hosting-001 --- BinderOptions.BindNonPublicProperties

**question_id:** `case-config-hosting-001`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `BinderOptions.BindNonPublicProperties` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `BinderOptions.BindNonPublicProperties` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Configuration.BinderOptions();
Console.WriteLine(baseline.BindNonPublicProperties);
// Observed on .NET 10: False
```

Compare `BindNonPublicProperties` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [BinderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.binderoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `BinderOptions, BindNonPublicProperties, configuration`

**Follow-ups:**

- Which registration supplies BinderOptions in your application?
- How could you detect a change to BindNonPublicProperties before deploying an upgrade?

## case-config-hosting-002 --- BinderOptions.ErrorOnUnknownConfiguration

**question_id:** `case-config-hosting-002`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `BinderOptions.ErrorOnUnknownConfiguration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `BinderOptions.ErrorOnUnknownConfiguration` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Configuration.BinderOptions();
Console.WriteLine(baseline.ErrorOnUnknownConfiguration);
// Observed on .NET 10: False
```

Compare `ErrorOnUnknownConfiguration` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [BinderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.binderoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `BinderOptions, ErrorOnUnknownConfiguration, configuration`

**Follow-ups:**

- Which registration supplies BinderOptions in your application?
- How could you detect a change to ErrorOnUnknownConfiguration before deploying an upgrade?

## case-config-hosting-003 --- ConsoleLifetimeOptions.SuppressStatusMessages

**question_id:** `case-config-hosting-003`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ConsoleLifetimeOptions.SuppressStatusMessages` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ConsoleLifetimeOptions.SuppressStatusMessages` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.ConsoleLifetimeOptions();
Console.WriteLine(baseline.SuppressStatusMessages);
// Observed on .NET 10: False
```

Compare `SuppressStatusMessages` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ConsoleLifetimeOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.consolelifetimeoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ConsoleLifetimeOptions, SuppressStatusMessages, configuration`

**Follow-ups:**

- Which registration supplies ConsoleLifetimeOptions in your application?
- How could you detect a change to SuppressStatusMessages before deploying an upgrade?

## case-config-hosting-004 --- HostOptions.ShutdownTimeout

**question_id:** `case-config-hosting-004`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostOptions.ShutdownTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostOptions.ShutdownTimeout` is `00:00:30` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.HostOptions();
Console.WriteLine(baseline.ShutdownTimeout);
// Observed on .NET 10: 00:00:30
```

Compare `ShutdownTimeout` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.hostoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostOptions, ShutdownTimeout, configuration`

**Follow-ups:**

- Which registration supplies HostOptions in your application?
- How could you detect a change to ShutdownTimeout before deploying an upgrade?

## case-config-hosting-005 --- HostOptions.StartupTimeout

**question_id:** `case-config-hosting-005`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostOptions.StartupTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostOptions.StartupTimeout` is `-00:00:00.0010000` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.HostOptions();
Console.WriteLine(baseline.StartupTimeout);
// Observed on .NET 10: -00:00:00.0010000
```

Compare `StartupTimeout` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.hostoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostOptions, StartupTimeout, configuration`

**Follow-ups:**

- Which registration supplies HostOptions in your application?
- How could you detect a change to StartupTimeout before deploying an upgrade?

## case-config-hosting-006 --- HostOptions.ServicesStartConcurrently

**question_id:** `case-config-hosting-006`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostOptions.ServicesStartConcurrently` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostOptions.ServicesStartConcurrently` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.HostOptions();
Console.WriteLine(baseline.ServicesStartConcurrently);
// Observed on .NET 10: False
```

Compare `ServicesStartConcurrently` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.hostoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostOptions, ServicesStartConcurrently, configuration`

**Follow-ups:**

- Which registration supplies HostOptions in your application?
- How could you detect a change to ServicesStartConcurrently before deploying an upgrade?

## case-config-hosting-007 --- HostOptions.ServicesStopConcurrently

**question_id:** `case-config-hosting-007`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostOptions.ServicesStopConcurrently` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostOptions.ServicesStopConcurrently` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.HostOptions();
Console.WriteLine(baseline.ServicesStopConcurrently);
// Observed on .NET 10: False
```

Compare `ServicesStopConcurrently` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.hostoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostOptions, ServicesStopConcurrently, configuration`

**Follow-ups:**

- Which registration supplies HostOptions in your application?
- How could you detect a change to ServicesStopConcurrently before deploying an upgrade?

## case-config-hosting-008 --- HostOptions.BackgroundServiceExceptionBehavior

**question_id:** `case-config-hosting-008`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostOptions.BackgroundServiceExceptionBehavior` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostOptions.BackgroundServiceExceptionBehavior` is `StopHost` (type `BackgroundServiceExceptionBehavior`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.HostOptions();
Console.WriteLine(baseline.BackgroundServiceExceptionBehavior);
// Observed on .NET 10: StopHost
```

Compare `BackgroundServiceExceptionBehavior` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.hostoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostOptions, BackgroundServiceExceptionBehavior, configuration`

**Follow-ups:**

- Which registration supplies HostOptions in your application?
- How could you detect a change to BackgroundServiceExceptionBehavior before deploying an upgrade?

## case-config-hosting-009 --- ServiceProviderOptions.ValidateScopes

**question_id:** `case-config-hosting-009`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ServiceProviderOptions.ValidateScopes` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ServiceProviderOptions.ValidateScopes` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.DependencyInjection.ServiceProviderOptions();
Console.WriteLine(baseline.ValidateScopes);
// Observed on .NET 10: False
```

Compare `ValidateScopes` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ServiceProviderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.serviceprovideroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ServiceProviderOptions, ValidateScopes, configuration`

**Follow-ups:**

- Which registration supplies ServiceProviderOptions in your application?
- How could you detect a change to ValidateScopes before deploying an upgrade?

## case-config-hosting-010 --- ServiceProviderOptions.ValidateOnBuild

**question_id:** `case-config-hosting-010`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ServiceProviderOptions.ValidateOnBuild` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ServiceProviderOptions.ValidateOnBuild` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.DependencyInjection.ServiceProviderOptions();
Console.WriteLine(baseline.ValidateOnBuild);
// Observed on .NET 10: False
```

Compare `ValidateOnBuild` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ServiceProviderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.serviceprovideroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ServiceProviderOptions, ValidateOnBuild, configuration`

**Follow-ups:**

- Which registration supplies ServiceProviderOptions in your application?
- How could you detect a change to ValidateOnBuild before deploying an upgrade?

## case-config-hosting-011 --- HttpClientFactoryOptions.HandlerLifetime

**question_id:** `case-config-hosting-011`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpClientFactoryOptions.HandlerLifetime` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpClientFactoryOptions.HandlerLifetime` is `00:02:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Http.HttpClientFactoryOptions();
Console.WriteLine(baseline.HandlerLifetime);
// Observed on .NET 10: 00:02:00
```

Compare `HandlerLifetime` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HttpClientFactoryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.http.httpclientfactoryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpClientFactoryOptions, HandlerLifetime, configuration`

**Follow-ups:**

- Which registration supplies HttpClientFactoryOptions in your application?
- How could you detect a change to HandlerLifetime before deploying an upgrade?

## case-config-hosting-012 --- HttpClientFactoryOptions.SuppressHandlerScope

**question_id:** `case-config-hosting-012`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpClientFactoryOptions.SuppressHandlerScope` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpClientFactoryOptions.SuppressHandlerScope` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Http.HttpClientFactoryOptions();
Console.WriteLine(baseline.SuppressHandlerScope);
// Observed on .NET 10: False
```

Compare `SuppressHandlerScope` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HttpClientFactoryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.http.httpclientfactoryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpClientFactoryOptions, SuppressHandlerScope, configuration`

**Follow-ups:**

- Which registration supplies HttpClientFactoryOptions in your application?
- How could you detect a change to SuppressHandlerScope before deploying an upgrade?

## case-config-hosting-013 --- LoggerFactoryOptions.ActivityTrackingOptions

**question_id:** `case-config-hosting-013`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `LoggerFactoryOptions.ActivityTrackingOptions` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `LoggerFactoryOptions.ActivityTrackingOptions` is `None` (type `ActivityTrackingOptions`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.LoggerFactoryOptions();
Console.WriteLine(baseline.ActivityTrackingOptions);
// Observed on .NET 10: None
```

Compare `ActivityTrackingOptions` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [LoggerFactoryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.loggerfactoryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `LoggerFactoryOptions, ActivityTrackingOptions, configuration`

**Follow-ups:**

- Which registration supplies LoggerFactoryOptions in your application?
- How could you detect a change to ActivityTrackingOptions before deploying an upgrade?

## case-config-hosting-014 --- LoggerFilterOptions.CaptureScopes

**question_id:** `case-config-hosting-014`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `LoggerFilterOptions.CaptureScopes` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `LoggerFilterOptions.CaptureScopes` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.LoggerFilterOptions();
Console.WriteLine(baseline.CaptureScopes);
// Observed on .NET 10: True
```

Compare `CaptureScopes` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [LoggerFilterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.loggerfilteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `LoggerFilterOptions, CaptureScopes, configuration`

**Follow-ups:**

- Which registration supplies LoggerFilterOptions in your application?
- How could you detect a change to CaptureScopes before deploying an upgrade?

## case-config-hosting-015 --- LoggerFilterOptions.MinLevel

**question_id:** `case-config-hosting-015`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `LoggerFilterOptions.MinLevel` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `LoggerFilterOptions.MinLevel` is `Trace` (type `LogLevel`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.LoggerFilterOptions();
Console.WriteLine(baseline.MinLevel);
// Observed on .NET 10: Trace
```

Compare `MinLevel` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [LoggerFilterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.loggerfilteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `LoggerFilterOptions, MinLevel, configuration`

**Follow-ups:**

- Which registration supplies LoggerFilterOptions in your application?
- How could you detect a change to MinLevel before deploying an upgrade?

## case-config-hosting-016 --- LogDefineOptions.SkipEnabledCheck

**question_id:** `case-config-hosting-016`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `LogDefineOptions.SkipEnabledCheck` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `LogDefineOptions.SkipEnabledCheck` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.LogDefineOptions();
Console.WriteLine(baseline.SkipEnabledCheck);
// Observed on .NET 10: False
```

Compare `SkipEnabledCheck` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [LogDefineOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.logdefineoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `LogDefineOptions, SkipEnabledCheck, configuration`

**Follow-ups:**

- Which registration supplies LogDefineOptions in your application?
- How could you detect a change to SkipEnabledCheck before deploying an upgrade?

## case-config-hosting-017 --- ConsoleFormatterOptions.IncludeScopes

**question_id:** `case-config-hosting-017`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ConsoleFormatterOptions.IncludeScopes` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ConsoleFormatterOptions.IncludeScopes` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.ConsoleFormatterOptions();
Console.WriteLine(baseline.IncludeScopes);
// Observed on .NET 10: False
```

Compare `IncludeScopes` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ConsoleFormatterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.consoleformatteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ConsoleFormatterOptions, IncludeScopes, configuration`

**Follow-ups:**

- Which registration supplies ConsoleFormatterOptions in your application?
- How could you detect a change to IncludeScopes before deploying an upgrade?

## case-config-hosting-018 --- ConsoleFormatterOptions.UseUtcTimestamp

**question_id:** `case-config-hosting-018`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ConsoleFormatterOptions.UseUtcTimestamp` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ConsoleFormatterOptions.UseUtcTimestamp` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.ConsoleFormatterOptions();
Console.WriteLine(baseline.UseUtcTimestamp);
// Observed on .NET 10: False
```

Compare `UseUtcTimestamp` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ConsoleFormatterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.consoleformatteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ConsoleFormatterOptions, UseUtcTimestamp, configuration`

**Follow-ups:**

- Which registration supplies ConsoleFormatterOptions in your application?
- How could you detect a change to UseUtcTimestamp before deploying an upgrade?

## case-config-hosting-019 --- ConsoleLoggerOptions.LogToStandardErrorThreshold

**question_id:** `case-config-hosting-019`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ConsoleLoggerOptions.LogToStandardErrorThreshold` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ConsoleLoggerOptions.LogToStandardErrorThreshold` is `None` (type `LogLevel`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.ConsoleLoggerOptions();
Console.WriteLine(baseline.LogToStandardErrorThreshold);
// Observed on .NET 10: None
```

Compare `LogToStandardErrorThreshold` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ConsoleLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.consoleloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ConsoleLoggerOptions, LogToStandardErrorThreshold, configuration`

**Follow-ups:**

- Which registration supplies ConsoleLoggerOptions in your application?
- How could you detect a change to LogToStandardErrorThreshold before deploying an upgrade?

## case-config-hosting-020 --- ConsoleLoggerOptions.QueueFullMode

**question_id:** `case-config-hosting-020`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ConsoleLoggerOptions.QueueFullMode` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ConsoleLoggerOptions.QueueFullMode` is `Wait` (type `ConsoleLoggerQueueFullMode`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.ConsoleLoggerOptions();
Console.WriteLine(baseline.QueueFullMode);
// Observed on .NET 10: Wait
```

Compare `QueueFullMode` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ConsoleLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.consoleloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ConsoleLoggerOptions, QueueFullMode, configuration`

**Follow-ups:**

- Which registration supplies ConsoleLoggerOptions in your application?
- How could you detect a change to QueueFullMode before deploying an upgrade?

## case-config-hosting-021 --- ConsoleLoggerOptions.MaxQueueLength

**question_id:** `case-config-hosting-021`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ConsoleLoggerOptions.MaxQueueLength` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ConsoleLoggerOptions.MaxQueueLength` is `2500` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.ConsoleLoggerOptions();
Console.WriteLine(baseline.MaxQueueLength);
// Observed on .NET 10: 2500
```

Compare `MaxQueueLength` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [ConsoleLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.consoleloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ConsoleLoggerOptions, MaxQueueLength, configuration`

**Follow-ups:**

- Which registration supplies ConsoleLoggerOptions in your application?
- How could you detect a change to MaxQueueLength before deploying an upgrade?

## case-config-hosting-022 --- SimpleConsoleFormatterOptions.ColorBehavior

**question_id:** `case-config-hosting-022`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SimpleConsoleFormatterOptions.ColorBehavior` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SimpleConsoleFormatterOptions.ColorBehavior` is `Default` (type `LoggerColorBehavior`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.SimpleConsoleFormatterOptions();
Console.WriteLine(baseline.ColorBehavior);
// Observed on .NET 10: Default
```

Compare `ColorBehavior` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [SimpleConsoleFormatterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.simpleconsoleformatteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SimpleConsoleFormatterOptions, ColorBehavior, configuration`

**Follow-ups:**

- Which registration supplies SimpleConsoleFormatterOptions in your application?
- How could you detect a change to ColorBehavior before deploying an upgrade?

## case-config-hosting-023 --- SimpleConsoleFormatterOptions.SingleLine

**question_id:** `case-config-hosting-023`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SimpleConsoleFormatterOptions.SingleLine` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SimpleConsoleFormatterOptions.SingleLine` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Logging.Console.SimpleConsoleFormatterOptions();
Console.WriteLine(baseline.SingleLine);
// Observed on .NET 10: False
```

Compare `SingleLine` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [SimpleConsoleFormatterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.logging.console.simpleconsoleformatteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SimpleConsoleFormatterOptions, SingleLine, configuration`

**Follow-ups:**

- Which registration supplies SimpleConsoleFormatterOptions in your application?
- How could you detect a change to SingleLine before deploying an upgrade?

## case-config-hosting-024 --- BrotliCompressionProviderOptions.Level

**question_id:** `case-config-hosting-024`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `BrotliCompressionProviderOptions.Level` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `BrotliCompressionProviderOptions.Level` is `Fastest` (type `CompressionLevel`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.ResponseCompression.BrotliCompressionProviderOptions();
Console.WriteLine(baseline.Level);
// Observed on .NET 10: Fastest
```

Compare `Level` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [BrotliCompressionProviderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.responsecompression.brotlicompressionprovideroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `BrotliCompressionProviderOptions, Level, configuration`

**Follow-ups:**

- Which registration supplies BrotliCompressionProviderOptions in your application?
- How could you detect a change to Level before deploying an upgrade?

## case-config-hosting-025 --- GzipCompressionProviderOptions.Level

**question_id:** `case-config-hosting-025`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `GzipCompressionProviderOptions.Level` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `GzipCompressionProviderOptions.Level` is `Fastest` (type `CompressionLevel`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.ResponseCompression.GzipCompressionProviderOptions();
Console.WriteLine(baseline.Level);
// Observed on .NET 10: Fastest
```

Compare `Level` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [GzipCompressionProviderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.responsecompression.gzipcompressionprovideroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `GzipCompressionProviderOptions, Level, configuration`

**Follow-ups:**

- Which registration supplies GzipCompressionProviderOptions in your application?
- How could you detect a change to Level before deploying an upgrade?

## case-config-hosting-026 --- HealthCheckOptions.AllowCachingResponses

**question_id:** `case-config-hosting-026`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HealthCheckOptions.AllowCachingResponses` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HealthCheckOptions.AllowCachingResponses` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions();
Console.WriteLine(baseline.AllowCachingResponses);
// Observed on .NET 10: False
```

Compare `AllowCachingResponses` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HealthCheckOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.diagnostics.healthchecks.healthcheckoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HealthCheckOptions, AllowCachingResponses, configuration`

**Follow-ups:**

- Which registration supplies HealthCheckOptions in your application?
- How could you detect a change to AllowCachingResponses before deploying an upgrade?

## case-config-hosting-027 --- HostFilteringOptions.AllowEmptyHosts

**question_id:** `case-config-hosting-027`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostFilteringOptions.AllowEmptyHosts` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostFilteringOptions.AllowEmptyHosts` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HostFiltering.HostFilteringOptions();
Console.WriteLine(baseline.AllowEmptyHosts);
// Observed on .NET 10: True
```

Compare `AllowEmptyHosts` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostFilteringOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.hostfiltering.hostfilteringoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostFilteringOptions, AllowEmptyHosts, configuration`

**Follow-ups:**

- Which registration supplies HostFilteringOptions in your application?
- How could you detect a change to AllowEmptyHosts before deploying an upgrade?

## case-config-hosting-028 --- HostFilteringOptions.IncludeFailureMessage

**question_id:** `case-config-hosting-028`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HostFilteringOptions.IncludeFailureMessage` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HostFilteringOptions.IncludeFailureMessage` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HostFiltering.HostFilteringOptions();
Console.WriteLine(baseline.IncludeFailureMessage);
// Observed on .NET 10: True
```

Compare `IncludeFailureMessage` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [HostFilteringOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.hostfiltering.hostfilteringoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HostFilteringOptions, IncludeFailureMessage, configuration`

**Follow-ups:**

- Which registration supplies HostFilteringOptions in your application?
- How could you detect a change to IncludeFailureMessage before deploying an upgrade?

## case-config-hosting-029 --- WebHostBuilderOptions.SuppressEnvironmentConfiguration

**question_id:** `case-config-hosting-029`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `WebHostBuilderOptions.SuppressEnvironmentConfiguration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `WebHostBuilderOptions.SuppressEnvironmentConfiguration` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.Extensions.Hosting.WebHostBuilderOptions();
Console.WriteLine(baseline.SuppressEnvironmentConfiguration);
// Observed on .NET 10: False
```

Compare `SuppressEnvironmentConfiguration` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [WebHostBuilderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.webhostbuilderoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `WebHostBuilderOptions, SuppressEnvironmentConfiguration, configuration`

**Follow-ups:**

- Which registration supplies WebHostBuilderOptions in your application?
- How could you detect a change to SuppressEnvironmentConfiguration before deploying an upgrade?

## case-config-hosting-030 --- W3CLoggerOptions.FileName

**question_id:** `case-config-hosting-030`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `W3CLoggerOptions.FileName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `W3CLoggerOptions.FileName` is `w3clog-` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.W3CLoggerOptions();
Console.WriteLine(baseline.FileName);
// Observed on .NET 10: w3clog-
```

Compare `FileName` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [W3CLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.w3cloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `W3CLoggerOptions, FileName, configuration`

**Follow-ups:**

- Which registration supplies W3CLoggerOptions in your application?
- How could you detect a change to FileName before deploying an upgrade?

## case-config-hosting-031 --- W3CLoggerOptions.LogDirectory

**question_id:** `case-config-hosting-031`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `W3CLoggerOptions.LogDirectory` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `W3CLoggerOptions.LogDirectory` is an empty string (type `String`). An empty value is not "no logging": the W3C logger then writes `w3clog-*.txt` files to a `logs` folder under the content root, so a read-only container file system needs an explicit writable directory. A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.W3CLoggerOptions();
Console.WriteLine(baseline.LogDirectory);
// Observed on .NET 10: "" (empty). At run time the logger then writes to {ContentRootPath}/logs.
```

Compare `LogDirectory` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [W3CLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.w3cloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `W3CLoggerOptions, LogDirectory, configuration`

**Follow-ups:**

- Which registration supplies W3CLoggerOptions in your application?
- How could you detect a change to LogDirectory before deploying an upgrade?

## case-config-hosting-032 --- W3CLoggerOptions.FlushInterval

**question_id:** `case-config-hosting-032`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `W3CLoggerOptions.FlushInterval` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `W3CLoggerOptions.FlushInterval` is `00:00:01` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.W3CLoggerOptions();
Console.WriteLine(baseline.FlushInterval);
// Observed on .NET 10: 00:00:01
```

Compare `FlushInterval` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [W3CLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.w3cloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `W3CLoggerOptions, FlushInterval, configuration`

**Follow-ups:**

- Which registration supplies W3CLoggerOptions in your application?
- How could you detect a change to FlushInterval before deploying an upgrade?

## case-config-hosting-033 --- W3CLoggerOptions.LoggingFields

**question_id:** `case-config-hosting-033`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `W3CLoggerOptions.LoggingFields` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `W3CLoggerOptions.LoggingFields` is `Date, Time, ServerName, ConnectionInfoFields, ProtocolStatus, TimeTaken, Request` (type `W3CLoggingFields`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.W3CLoggerOptions();
Console.WriteLine(baseline.LoggingFields);
// Observed on .NET 10: Date, Time, ServerName, ConnectionInfoFields, ProtocolStatus, TimeTaken, Request
```

Compare `LoggingFields` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [W3CLoggerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.w3cloggeroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `W3CLoggerOptions, LoggingFields, configuration`

**Follow-ups:**

- Which registration supplies W3CLoggerOptions in your application?
- How could you detect a change to LoggingFields before deploying an upgrade?

## case-config-hosting-034 --- DataProtectionTokenProviderOptions.Name

**question_id:** `case-config-hosting-034`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `DataProtectionTokenProviderOptions.Name` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `DataProtectionTokenProviderOptions.Name` is `DataProtectorTokenProvider` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.DataProtectionTokenProviderOptions();
Console.WriteLine(baseline.Name);
// Observed on .NET 10: DataProtectorTokenProvider
```

Compare `Name` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [DataProtectionTokenProviderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.dataprotectiontokenprovideroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `DataProtectionTokenProviderOptions, Name, configuration`

**Follow-ups:**

- Which registration supplies DataProtectionTokenProviderOptions in your application?
- How could you detect a change to Name before deploying an upgrade?

## case-config-hosting-035 --- DataProtectionTokenProviderOptions.TokenLifespan

**question_id:** `case-config-hosting-035`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `DataProtectionTokenProviderOptions.TokenLifespan` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `DataProtectionTokenProviderOptions.TokenLifespan` is `1.00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Identity.DataProtectionTokenProviderOptions();
Console.WriteLine(baseline.TokenLifespan);
// Observed on .NET 10: 1.00:00:00
```

Compare `TokenLifespan` on the instance actually consumed by the service. Compare startup logs from an isolated test host with production registration order. A later options delegate can replace the earlier value before the first consumer resolves it.

**Official documentation**

- [DataProtectionTokenProviderOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.identity.dataprotectiontokenprovideroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `DataProtectionTokenProviderOptions, TokenLifespan, configuration`

**Follow-ups:**

- Which registration supplies DataProtectionTokenProviderOptions in your application?
- How could you detect a change to TokenLifespan before deploying an upgrade?


## case-config-hosting-incident-01 --- A graceful shutdown loses pending flushes

**question_id:** `case-config-hosting-incident-01`\
**topic_id:** `case-config-hosting`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A graceful shutdown loses pending flushes. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
options.ShutdownTimeout=TimeSpan.FromSeconds(2);
```

**Answer**

A five-second cooperative drain exceeds the host budget. Allow drain time within the external termination grace period.

**Real-world example**

```text
options.ShutdownTimeout=TimeSpan.FromSeconds(10);
```

**Regression check** — Stop during a five-second flush and verify persistence. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [HostOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.hosting.hostoptions)

**Keywords:** `ASP.NET Core configuration - hosting, scenario, pending, flushes`

**Follow-ups:**

- What changes if the orchestrator grants only three seconds?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET Core configuration - stream
**topic_id:** `case-config-stream`
**priority:** `Strong`

## case-config-stream-001 --- HttpConnectionDispatcherOptions.Transports

**question_id:** `case-config-stream-001`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpConnectionDispatcherOptions.Transports` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpConnectionDispatcherOptions.Transports` is `WebSockets, ServerSentEvents, LongPolling` (type `HttpTransportType`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.HttpConnectionDispatcherOptions();
Console.WriteLine(baseline.Transports);
// Observed on .NET 10: WebSockets, ServerSentEvents, LongPolling
```

Compare `Transports` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpConnectionDispatcherOptions, Transports, configuration`

**Follow-ups:**

- Which registration supplies HttpConnectionDispatcherOptions in your application?
- How could you detect a change to Transports before deploying an upgrade?

## case-config-stream-002 --- HttpConnectionDispatcherOptions.TransportMaxBufferSize

**question_id:** `case-config-stream-002`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpConnectionDispatcherOptions.TransportMaxBufferSize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpConnectionDispatcherOptions.TransportMaxBufferSize` is `65536` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.HttpConnectionDispatcherOptions();
Console.WriteLine(baseline.TransportMaxBufferSize);
// Observed on .NET 10: 65536
```

Compare `TransportMaxBufferSize` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpConnectionDispatcherOptions, TransportMaxBufferSize, configuration`

**Follow-ups:**

- Which registration supplies HttpConnectionDispatcherOptions in your application?
- How could you detect a change to TransportMaxBufferSize before deploying an upgrade?

## case-config-stream-003 --- HttpConnectionDispatcherOptions.ApplicationMaxBufferSize

**question_id:** `case-config-stream-003`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpConnectionDispatcherOptions.ApplicationMaxBufferSize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpConnectionDispatcherOptions.ApplicationMaxBufferSize` is `65536` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.HttpConnectionDispatcherOptions();
Console.WriteLine(baseline.ApplicationMaxBufferSize);
// Observed on .NET 10: 65536
```

Compare `ApplicationMaxBufferSize` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpConnectionDispatcherOptions, ApplicationMaxBufferSize, configuration`

**Follow-ups:**

- Which registration supplies HttpConnectionDispatcherOptions in your application?
- How could you detect a change to ApplicationMaxBufferSize before deploying an upgrade?

## case-config-stream-004 --- HttpConnectionDispatcherOptions.MinimumProtocolVersion

**question_id:** `case-config-stream-004`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpConnectionDispatcherOptions.MinimumProtocolVersion` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpConnectionDispatcherOptions.MinimumProtocolVersion` is `0` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.HttpConnectionDispatcherOptions();
Console.WriteLine(baseline.MinimumProtocolVersion);
// Observed on .NET 10: 0
```

Compare `MinimumProtocolVersion` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpConnectionDispatcherOptions, MinimumProtocolVersion, configuration`

**Follow-ups:**

- Which registration supplies HttpConnectionDispatcherOptions in your application?
- How could you detect a change to MinimumProtocolVersion before deploying an upgrade?

## case-config-stream-005 --- HttpConnectionDispatcherOptions.TransportSendTimeout

**question_id:** `case-config-stream-005`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpConnectionDispatcherOptions.TransportSendTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpConnectionDispatcherOptions.TransportSendTimeout` is `00:00:10` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.HttpConnectionDispatcherOptions();
Console.WriteLine(baseline.TransportSendTimeout);
// Observed on .NET 10: 00:00:10
```

Compare `TransportSendTimeout` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpConnectionDispatcherOptions, TransportSendTimeout, configuration`

**Follow-ups:**

- Which registration supplies HttpConnectionDispatcherOptions in your application?
- How could you detect a change to TransportSendTimeout before deploying an upgrade?

## case-config-stream-006 --- HttpConnectionDispatcherOptions.CloseOnAuthenticationExpiration

**question_id:** `case-config-stream-006`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpConnectionDispatcherOptions.CloseOnAuthenticationExpiration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpConnectionDispatcherOptions.CloseOnAuthenticationExpiration` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.HttpConnectionDispatcherOptions();
Console.WriteLine(baseline.CloseOnAuthenticationExpiration);
// Observed on .NET 10: False
```

Compare `CloseOnAuthenticationExpiration` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpConnectionDispatcherOptions, CloseOnAuthenticationExpiration, configuration`

**Follow-ups:**

- Which registration supplies HttpConnectionDispatcherOptions in your application?
- How could you detect a change to CloseOnAuthenticationExpiration before deploying an upgrade?

## case-config-stream-007 --- LongPollingOptions.PollTimeout

**question_id:** `case-config-stream-007`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `LongPollingOptions.PollTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `LongPollingOptions.PollTimeout` is `00:01:30` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Connections.LongPollingOptions();
Console.WriteLine(baseline.PollTimeout);
// Observed on .NET 10: 00:01:30
```

Compare `PollTimeout` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [LongPollingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.longpollingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `LongPollingOptions, PollTimeout, configuration`

**Follow-ups:**

- Which registration supplies LongPollingOptions in your application?
- How could you detect a change to PollTimeout before deploying an upgrade?

## case-config-stream-008 --- CircuitOptions.DisconnectedCircuitMaxRetained

**question_id:** `case-config-stream-008`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitOptions.DisconnectedCircuitMaxRetained` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitOptions.DisconnectedCircuitMaxRetained` is `100` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitOptions();
Console.WriteLine(baseline.DisconnectedCircuitMaxRetained);
// Observed on .NET 10: 100
```

Compare `DisconnectedCircuitMaxRetained` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitOptions, DisconnectedCircuitMaxRetained, configuration`

**Follow-ups:**

- Which registration supplies CircuitOptions in your application?
- How could you detect a change to DisconnectedCircuitMaxRetained before deploying an upgrade?

## case-config-stream-009 --- CircuitOptions.DisconnectedCircuitRetentionPeriod

**question_id:** `case-config-stream-009`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitOptions.DisconnectedCircuitRetentionPeriod` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitOptions.DisconnectedCircuitRetentionPeriod` is `00:03:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitOptions();
Console.WriteLine(baseline.DisconnectedCircuitRetentionPeriod);
// Observed on .NET 10: 00:03:00
```

Compare `DisconnectedCircuitRetentionPeriod` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitOptions, DisconnectedCircuitRetentionPeriod, configuration`

**Follow-ups:**

- Which registration supplies CircuitOptions in your application?
- How could you detect a change to DisconnectedCircuitRetentionPeriod before deploying an upgrade?

## case-config-stream-010 --- CircuitOptions.PersistedCircuitInMemoryMaxRetained

**question_id:** `case-config-stream-010`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitOptions.PersistedCircuitInMemoryMaxRetained` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitOptions.PersistedCircuitInMemoryMaxRetained` is `1000` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitOptions();
Console.WriteLine(baseline.PersistedCircuitInMemoryMaxRetained);
// Observed on .NET 10: 1000
```

Compare `PersistedCircuitInMemoryMaxRetained` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitOptions, PersistedCircuitInMemoryMaxRetained, configuration`

**Follow-ups:**

- Which registration supplies CircuitOptions in your application?
- How could you detect a change to PersistedCircuitInMemoryMaxRetained before deploying an upgrade?

## case-config-stream-011 --- CircuitOptions.PersistedCircuitInMemoryRetentionPeriod

**question_id:** `case-config-stream-011`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitOptions.PersistedCircuitInMemoryRetentionPeriod` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitOptions.PersistedCircuitInMemoryRetentionPeriod` is `02:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitOptions();
Console.WriteLine(baseline.PersistedCircuitInMemoryRetentionPeriod);
// Observed on .NET 10: 02:00:00
```

Compare `PersistedCircuitInMemoryRetentionPeriod` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitOptions, PersistedCircuitInMemoryRetentionPeriod, configuration`

**Follow-ups:**

- Which registration supplies CircuitOptions in your application?
- How could you detect a change to PersistedCircuitInMemoryRetentionPeriod before deploying an upgrade?

## case-config-stream-012 --- CircuitOptions.DetailedErrors

**question_id:** `case-config-stream-012`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitOptions.DetailedErrors` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitOptions.DetailedErrors` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitOptions();
Console.WriteLine(baseline.DetailedErrors);
// Observed on .NET 10: False
```

Compare `DetailedErrors` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitOptions, DetailedErrors, configuration`

**Follow-ups:**

- Which registration supplies CircuitOptions in your application?
- How could you detect a change to DetailedErrors before deploying an upgrade?

## case-config-stream-013 --- CircuitOptions.JSInteropDefaultCallTimeout

**question_id:** `case-config-stream-013`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitOptions.JSInteropDefaultCallTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitOptions.JSInteropDefaultCallTimeout` is `00:01:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitOptions();
Console.WriteLine(baseline.JSInteropDefaultCallTimeout);
// Observed on .NET 10: 00:01:00
```

Compare `JSInteropDefaultCallTimeout` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitOptions, JSInteropDefaultCallTimeout, configuration`

**Follow-ups:**

- Which registration supplies CircuitOptions in your application?
- How could you detect a change to JSInteropDefaultCallTimeout before deploying an upgrade?

## case-config-stream-014 --- CircuitRootComponentOptions.MaxJSRootComponents

**question_id:** `case-config-stream-014`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CircuitRootComponentOptions.MaxJSRootComponents` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CircuitRootComponentOptions.MaxJSRootComponents` is `100` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.CircuitRootComponentOptions();
Console.WriteLine(baseline.MaxJSRootComponents);
// Observed on .NET 10: 100
```

Compare `MaxJSRootComponents` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [CircuitRootComponentOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.circuitrootcomponentoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CircuitRootComponentOptions, MaxJSRootComponents, configuration`

**Follow-ups:**

- Which registration supplies CircuitRootComponentOptions in your application?
- How could you detect a change to MaxJSRootComponents before deploying an upgrade?

## case-config-stream-015 --- HttpsConnectionAdapterOptions.ClientCertificateMode

**question_id:** `case-config-stream-015`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpsConnectionAdapterOptions.ClientCertificateMode` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpsConnectionAdapterOptions.ClientCertificateMode` is `NoCertificate` (type `ClientCertificateMode`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Https.HttpsConnectionAdapterOptions();
Console.WriteLine(baseline.ClientCertificateMode);
// Observed on .NET 10: NoCertificate
```

Compare `ClientCertificateMode` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpsConnectionAdapterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.https.httpsconnectionadapteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpsConnectionAdapterOptions, ClientCertificateMode, configuration`

**Follow-ups:**

- Which registration supplies HttpsConnectionAdapterOptions in your application?
- How could you detect a change to ClientCertificateMode before deploying an upgrade?

## case-config-stream-016 --- HttpsConnectionAdapterOptions.CheckCertificateRevocation

**question_id:** `case-config-stream-016`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpsConnectionAdapterOptions.CheckCertificateRevocation` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpsConnectionAdapterOptions.CheckCertificateRevocation` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Https.HttpsConnectionAdapterOptions();
Console.WriteLine(baseline.CheckCertificateRevocation);
// Observed on .NET 10: False
```

Compare `CheckCertificateRevocation` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpsConnectionAdapterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.https.httpsconnectionadapteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpsConnectionAdapterOptions, CheckCertificateRevocation, configuration`

**Follow-ups:**

- Which registration supplies HttpsConnectionAdapterOptions in your application?
- How could you detect a change to CheckCertificateRevocation before deploying an upgrade?

## case-config-stream-017 --- HttpsConnectionAdapterOptions.HandshakeTimeout

**question_id:** `case-config-stream-017`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpsConnectionAdapterOptions.HandshakeTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpsConnectionAdapterOptions.HandshakeTimeout` is `00:00:10` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Https.HttpsConnectionAdapterOptions();
Console.WriteLine(baseline.HandshakeTimeout);
// Observed on .NET 10: 00:00:10
```

Compare `HandshakeTimeout` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HttpsConnectionAdapterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.https.httpsconnectionadapteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpsConnectionAdapterOptions, HandshakeTimeout, configuration`

**Follow-ups:**

- Which registration supplies HttpsConnectionAdapterOptions in your application?
- How could you detect a change to HandshakeTimeout before deploying an upgrade?

## case-config-stream-018 --- SocketTransportOptions.WaitForDataBeforeAllocatingBuffer

**question_id:** `case-config-stream-018`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SocketTransportOptions.WaitForDataBeforeAllocatingBuffer` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SocketTransportOptions.WaitForDataBeforeAllocatingBuffer` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Transport.Sockets.SocketTransportOptions();
Console.WriteLine(baseline.WaitForDataBeforeAllocatingBuffer);
// Observed on .NET 10: True
```

Compare `WaitForDataBeforeAllocatingBuffer` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [SocketTransportOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.transport.sockets.sockettransportoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SocketTransportOptions, WaitForDataBeforeAllocatingBuffer, configuration`

**Follow-ups:**

- Which registration supplies SocketTransportOptions in your application?
- How could you detect a change to WaitForDataBeforeAllocatingBuffer before deploying an upgrade?

## case-config-stream-019 --- SocketTransportOptions.NoDelay

**question_id:** `case-config-stream-019`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SocketTransportOptions.NoDelay` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SocketTransportOptions.NoDelay` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Transport.Sockets.SocketTransportOptions();
Console.WriteLine(baseline.NoDelay);
// Observed on .NET 10: True
```

Compare `NoDelay` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [SocketTransportOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.transport.sockets.sockettransportoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SocketTransportOptions, NoDelay, configuration`

**Follow-ups:**

- Which registration supplies SocketTransportOptions in your application?
- How could you detect a change to NoDelay before deploying an upgrade?

## case-config-stream-020 --- SocketTransportOptions.Backlog

**question_id:** `case-config-stream-020`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `SocketTransportOptions.Backlog` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `SocketTransportOptions.Backlog` is `512` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Transport.Sockets.SocketTransportOptions();
Console.WriteLine(baseline.Backlog);
// Observed on .NET 10: 512
```

Compare `Backlog` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [SocketTransportOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.transport.sockets.sockettransportoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `SocketTransportOptions, Backlog, configuration`

**Follow-ups:**

- Which registration supplies SocketTransportOptions in your application?
- How could you detect a change to Backlog before deploying an upgrade?

## case-config-stream-021 --- HubConnectionContextOptions.KeepAliveInterval

**question_id:** `case-config-stream-021`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubConnectionContextOptions.KeepAliveInterval` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubConnectionContextOptions.KeepAliveInterval` is `00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubConnectionContextOptions();
Console.WriteLine(baseline.KeepAliveInterval);
// Observed on .NET 10: 00:00:00
```

Compare `KeepAliveInterval` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubConnectionContextOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.hubconnectioncontextoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubConnectionContextOptions, KeepAliveInterval, configuration`

**Follow-ups:**

- Which registration supplies HubConnectionContextOptions in your application?
- How could you detect a change to KeepAliveInterval before deploying an upgrade?

## case-config-stream-022 --- HubConnectionContextOptions.ClientTimeoutInterval

**question_id:** `case-config-stream-022`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubConnectionContextOptions.ClientTimeoutInterval` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubConnectionContextOptions.ClientTimeoutInterval` is `00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubConnectionContextOptions();
Console.WriteLine(baseline.ClientTimeoutInterval);
// Observed on .NET 10: 00:00:00
```

Compare `ClientTimeoutInterval` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubConnectionContextOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.hubconnectioncontextoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubConnectionContextOptions, ClientTimeoutInterval, configuration`

**Follow-ups:**

- Which registration supplies HubConnectionContextOptions in your application?
- How could you detect a change to ClientTimeoutInterval before deploying an upgrade?

## case-config-stream-023 --- HubConnectionContextOptions.StreamBufferCapacity

**question_id:** `case-config-stream-023`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubConnectionContextOptions.StreamBufferCapacity` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubConnectionContextOptions.StreamBufferCapacity` is `0` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubConnectionContextOptions();
Console.WriteLine(baseline.StreamBufferCapacity);
// Observed on .NET 10: 0
```

Compare `StreamBufferCapacity` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubConnectionContextOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.hubconnectioncontextoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubConnectionContextOptions, StreamBufferCapacity, configuration`

**Follow-ups:**

- Which registration supplies HubConnectionContextOptions in your application?
- How could you detect a change to StreamBufferCapacity before deploying an upgrade?

## case-config-stream-024 --- HubConnectionContextOptions.MaximumParallelInvocations

**question_id:** `case-config-stream-024`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubConnectionContextOptions.MaximumParallelInvocations` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubConnectionContextOptions.MaximumParallelInvocations` is `1` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubConnectionContextOptions();
Console.WriteLine(baseline.MaximumParallelInvocations);
// Observed on .NET 10: 1
```

Compare `MaximumParallelInvocations` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubConnectionContextOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.hubconnectioncontextoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubConnectionContextOptions, MaximumParallelInvocations, configuration`

**Follow-ups:**

- Which registration supplies HubConnectionContextOptions in your application?
- How could you detect a change to MaximumParallelInvocations before deploying an upgrade?

## case-config-stream-025 --- HubOptions.MaximumParallelInvocationsPerClient

**question_id:** `case-config-stream-025`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubOptions.MaximumParallelInvocationsPerClient` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubOptions.MaximumParallelInvocationsPerClient` is `1` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubOptions();
Console.WriteLine(baseline.MaximumParallelInvocationsPerClient);
// Observed on .NET 10: 1
```

Compare `MaximumParallelInvocationsPerClient` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.huboptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubOptions, MaximumParallelInvocationsPerClient, configuration`

**Follow-ups:**

- Which registration supplies HubOptions in your application?
- How could you detect a change to MaximumParallelInvocationsPerClient before deploying an upgrade?

## case-config-stream-026 --- HubOptions.DisableImplicitFromServicesParameters

**question_id:** `case-config-stream-026`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubOptions.DisableImplicitFromServicesParameters` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubOptions.DisableImplicitFromServicesParameters` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubOptions();
Console.WriteLine(baseline.DisableImplicitFromServicesParameters);
// Observed on .NET 10: False
```

Compare `DisableImplicitFromServicesParameters` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.huboptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubOptions, DisableImplicitFromServicesParameters, configuration`

**Follow-ups:**

- Which registration supplies HubOptions in your application?
- How could you detect a change to DisableImplicitFromServicesParameters before deploying an upgrade?

## case-config-stream-027 --- HubOptions.StatefulReconnectBufferSize

**question_id:** `case-config-stream-027`\
**topic_id:** `case-config-stream`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HubOptions.StatefulReconnectBufferSize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HubOptions.StatefulReconnectBufferSize` is `100000` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.SignalR.HubOptions();
Console.WriteLine(baseline.StatefulReconnectBufferSize);
// Observed on .NET 10: 100000
```

Compare `StatefulReconnectBufferSize` on the instance actually consumed by the service. Exercise a real connection with a slow client and record disconnects, latency and queued bytes. An in-memory handler can bypass transport behavior entirely.

**Official documentation**

- [HubOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.huboptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HubOptions, StatefulReconnectBufferSize, configuration`

**Follow-ups:**

- Which registration supplies HubOptions in your application?
- How could you detect a change to StatefulReconnectBufferSize before deploying an upgrade?


## case-config-stream-incident-01 --- A live progress stream arrives in one burst

**question_id:** `case-config-stream-incident-01`\
**topic_id:** `case-config-stream`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A live progress stream arrives in one burst. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await response.WriteAsync(chunk,ct);
```

**Answer**

Application or proxy buffering can delay visible chunks. Flush at meaningful boundaries and verify intermediary buffering separately.

**Real-world example**

```csharp
await response.Body.FlushAsync(ct);
```

**Regression check** — Observe the first chunk before allowing the second. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [HttpConnectionDispatcherOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.connections.httpconnectiondispatcheroptions)

**Keywords:** `ASP.NET Core configuration - stream, scenario, arrives, burst`

**Follow-ups:**

- What changes if a reverse proxy buffers the stream?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET Core configuration - render
**topic_id:** `case-config-render`
**priority:** `Strong`

## case-config-render-001 --- RazorComponentsServiceOptions.DetailedErrors

**question_id:** `case-config-render-001`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorComponentsServiceOptions.DetailedErrors` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorComponentsServiceOptions.DetailedErrors` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Endpoints.RazorComponentsServiceOptions();
Console.WriteLine(baseline.DetailedErrors);
// Observed on .NET 10: False
```

Compare `DetailedErrors` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorComponentsServiceOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.endpoints.razorcomponentsserviceoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorComponentsServiceOptions, DetailedErrors, configuration`

**Follow-ups:**

- Which registration supplies RazorComponentsServiceOptions in your application?
- How could you detect a change to DetailedErrors before deploying an upgrade?

## case-config-render-002 --- RazorComponentsServiceOptions.MaxFormMappingCollectionSize

**question_id:** `case-config-render-002`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorComponentsServiceOptions.MaxFormMappingCollectionSize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorComponentsServiceOptions.MaxFormMappingCollectionSize` is `1024` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Endpoints.RazorComponentsServiceOptions();
Console.WriteLine(baseline.MaxFormMappingCollectionSize);
// Observed on .NET 10: 1024
```

Compare `MaxFormMappingCollectionSize` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorComponentsServiceOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.endpoints.razorcomponentsserviceoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorComponentsServiceOptions, MaxFormMappingCollectionSize, configuration`

**Follow-ups:**

- Which registration supplies RazorComponentsServiceOptions in your application?
- How could you detect a change to MaxFormMappingCollectionSize before deploying an upgrade?

## case-config-render-003 --- RazorComponentsServiceOptions.MaxFormMappingRecursionDepth

**question_id:** `case-config-render-003`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorComponentsServiceOptions.MaxFormMappingRecursionDepth` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorComponentsServiceOptions.MaxFormMappingRecursionDepth` is `64` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Endpoints.RazorComponentsServiceOptions();
Console.WriteLine(baseline.MaxFormMappingRecursionDepth);
// Observed on .NET 10: 64
```

Compare `MaxFormMappingRecursionDepth` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorComponentsServiceOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.endpoints.razorcomponentsserviceoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorComponentsServiceOptions, MaxFormMappingRecursionDepth, configuration`

**Follow-ups:**

- Which registration supplies RazorComponentsServiceOptions in your application?
- How could you detect a change to MaxFormMappingRecursionDepth before deploying an upgrade?

## case-config-render-004 --- RazorComponentsServiceOptions.MaxFormMappingErrorCount

**question_id:** `case-config-render-004`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorComponentsServiceOptions.MaxFormMappingErrorCount` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorComponentsServiceOptions.MaxFormMappingErrorCount` is `200` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Endpoints.RazorComponentsServiceOptions();
Console.WriteLine(baseline.MaxFormMappingErrorCount);
// Observed on .NET 10: 200
```

Compare `MaxFormMappingErrorCount` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorComponentsServiceOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.endpoints.razorcomponentsserviceoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorComponentsServiceOptions, MaxFormMappingErrorCount, configuration`

**Follow-ups:**

- Which registration supplies RazorComponentsServiceOptions in your application?
- How could you detect a change to MaxFormMappingErrorCount before deploying an upgrade?

## case-config-render-005 --- RazorComponentsServiceOptions.MaxFormMappingKeySize

**question_id:** `case-config-render-005`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorComponentsServiceOptions.MaxFormMappingKeySize` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorComponentsServiceOptions.MaxFormMappingKeySize` is `2048` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Endpoints.RazorComponentsServiceOptions();
Console.WriteLine(baseline.MaxFormMappingKeySize);
// Observed on .NET 10: 2048
```

Compare `MaxFormMappingKeySize` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorComponentsServiceOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.endpoints.razorcomponentsserviceoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorComponentsServiceOptions, MaxFormMappingKeySize, configuration`

**Follow-ups:**

- Which registration supplies RazorComponentsServiceOptions in your application?
- How could you detect a change to MaxFormMappingKeySize before deploying an upgrade?

## case-config-render-006 --- RazorComponentsServiceOptions.TemporaryRedirectionUrlValidityDuration

**question_id:** `case-config-render-006`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorComponentsServiceOptions.TemporaryRedirectionUrlValidityDuration` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorComponentsServiceOptions.TemporaryRedirectionUrlValidityDuration` is `00:05:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Endpoints.RazorComponentsServiceOptions();
Console.WriteLine(baseline.TemporaryRedirectionUrlValidityDuration);
// Observed on .NET 10: 00:05:00
```

Compare `TemporaryRedirectionUrlValidityDuration` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorComponentsServiceOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.endpoints.razorcomponentsserviceoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorComponentsServiceOptions, TemporaryRedirectionUrlValidityDuration, configuration`

**Follow-ups:**

- Which registration supplies RazorComponentsServiceOptions in your application?
- How could you detect a change to TemporaryRedirectionUrlValidityDuration before deploying an upgrade?

## case-config-render-007 --- ServerComponentsEndpointOptions.ContentSecurityFrameAncestorsPolicy

**question_id:** `case-config-render-007`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ServerComponentsEndpointOptions.ContentSecurityFrameAncestorsPolicy` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ServerComponentsEndpointOptions.ContentSecurityFrameAncestorsPolicy` is `'self'` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.ServerComponentsEndpointOptions();
Console.WriteLine(baseline.ContentSecurityFrameAncestorsPolicy);
// Observed on .NET 10: 'self'
```

Compare `ContentSecurityFrameAncestorsPolicy` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ServerComponentsEndpointOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.servercomponentsendpointoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ServerComponentsEndpointOptions, ContentSecurityFrameAncestorsPolicy, configuration`

**Follow-ups:**

- Which registration supplies ServerComponentsEndpointOptions in your application?
- How could you detect a change to ContentSecurityFrameAncestorsPolicy before deploying an upgrade?

## case-config-render-008 --- ServerComponentsEndpointOptions.DisableWebSocketCompression

**question_id:** `case-config-render-008`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ServerComponentsEndpointOptions.DisableWebSocketCompression` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ServerComponentsEndpointOptions.DisableWebSocketCompression` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Components.Server.ServerComponentsEndpointOptions();
Console.WriteLine(baseline.DisableWebSocketCompression);
// Observed on .NET 10: False
```

Compare `DisableWebSocketCompression` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ServerComponentsEndpointOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.components.server.servercomponentsendpointoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ServerComponentsEndpointOptions, DisableWebSocketCompression, configuration`

**Follow-ups:**

- Which registration supplies ServerComponentsEndpointOptions in your application?
- How could you detect a change to DisableWebSocketCompression before deploying an upgrade?

## case-config-render-009 --- ApiBehaviorOptions.SuppressModelStateInvalidFilter

**question_id:** `case-config-render-009`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ApiBehaviorOptions.SuppressModelStateInvalidFilter` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ApiBehaviorOptions.SuppressModelStateInvalidFilter` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ApiBehaviorOptions();
Console.WriteLine(baseline.SuppressModelStateInvalidFilter);
// Observed on .NET 10: False
```

Compare `SuppressModelStateInvalidFilter` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ApiBehaviorOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.apibehavioroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ApiBehaviorOptions, SuppressModelStateInvalidFilter, configuration`

**Follow-ups:**

- Which registration supplies ApiBehaviorOptions in your application?
- How could you detect a change to SuppressModelStateInvalidFilter before deploying an upgrade?

## case-config-render-010 --- ApiBehaviorOptions.SuppressInferBindingSourcesForParameters

**question_id:** `case-config-render-010`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ApiBehaviorOptions.SuppressInferBindingSourcesForParameters` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ApiBehaviorOptions.SuppressInferBindingSourcesForParameters` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ApiBehaviorOptions();
Console.WriteLine(baseline.SuppressInferBindingSourcesForParameters);
// Observed on .NET 10: False
```

Compare `SuppressInferBindingSourcesForParameters` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ApiBehaviorOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.apibehavioroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ApiBehaviorOptions, SuppressInferBindingSourcesForParameters, configuration`

**Follow-ups:**

- Which registration supplies ApiBehaviorOptions in your application?
- How could you detect a change to SuppressInferBindingSourcesForParameters before deploying an upgrade?

## case-config-render-011 --- ApiBehaviorOptions.DisableImplicitFromServicesParameters

**question_id:** `case-config-render-011`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ApiBehaviorOptions.DisableImplicitFromServicesParameters` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ApiBehaviorOptions.DisableImplicitFromServicesParameters` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ApiBehaviorOptions();
Console.WriteLine(baseline.DisableImplicitFromServicesParameters);
// Observed on .NET 10: False
```

Compare `DisableImplicitFromServicesParameters` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ApiBehaviorOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.apibehavioroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ApiBehaviorOptions, DisableImplicitFromServicesParameters, configuration`

**Follow-ups:**

- Which registration supplies ApiBehaviorOptions in your application?
- How could you detect a change to DisableImplicitFromServicesParameters before deploying an upgrade?

## case-config-render-012 --- ApiBehaviorOptions.SuppressConsumesConstraintForFormFileParameters

**question_id:** `case-config-render-012`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ApiBehaviorOptions.SuppressConsumesConstraintForFormFileParameters` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ApiBehaviorOptions.SuppressConsumesConstraintForFormFileParameters` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ApiBehaviorOptions();
Console.WriteLine(baseline.SuppressConsumesConstraintForFormFileParameters);
// Observed on .NET 10: False
```

Compare `SuppressConsumesConstraintForFormFileParameters` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ApiBehaviorOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.apibehavioroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ApiBehaviorOptions, SuppressConsumesConstraintForFormFileParameters, configuration`

**Follow-ups:**

- Which registration supplies ApiBehaviorOptions in your application?
- How could you detect a change to SuppressConsumesConstraintForFormFileParameters before deploying an upgrade?

## case-config-render-013 --- ApiBehaviorOptions.SuppressMapClientErrors

**question_id:** `case-config-render-013`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ApiBehaviorOptions.SuppressMapClientErrors` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ApiBehaviorOptions.SuppressMapClientErrors` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ApiBehaviorOptions();
Console.WriteLine(baseline.SuppressMapClientErrors);
// Observed on .NET 10: False
```

Compare `SuppressMapClientErrors` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [ApiBehaviorOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.apibehavioroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ApiBehaviorOptions, SuppressMapClientErrors, configuration`

**Follow-ups:**

- Which registration supplies ApiBehaviorOptions in your application?
- How could you detect a change to SuppressMapClientErrors before deploying an upgrade?

## case-config-render-014 --- JsonOptions.AllowInputFormatterExceptionMessages

**question_id:** `case-config-render-014`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `JsonOptions.AllowInputFormatterExceptionMessages` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `JsonOptions.AllowInputFormatterExceptionMessages` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.JsonOptions();
Console.WriteLine(baseline.AllowInputFormatterExceptionMessages);
// Observed on .NET 10: True
```

Compare `AllowInputFormatterExceptionMessages` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [JsonOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.jsonoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `JsonOptions, AllowInputFormatterExceptionMessages, configuration`

**Follow-ups:**

- Which registration supplies JsonOptions in your application?
- How could you detect a change to AllowInputFormatterExceptionMessages before deploying an upgrade?

## case-config-render-015 --- MvcOptions.EnableEndpointRouting

**question_id:** `case-config-render-015`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MvcOptions.EnableEndpointRouting` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MvcOptions.EnableEndpointRouting` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.MvcOptions();
Console.WriteLine(baseline.EnableEndpointRouting);
// Observed on .NET 10: True
```

Compare `EnableEndpointRouting` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [MvcOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.mvcoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MvcOptions, EnableEndpointRouting, configuration`

**Follow-ups:**

- Which registration supplies MvcOptions in your application?
- How could you detect a change to EnableEndpointRouting before deploying an upgrade?

## case-config-render-016 --- MvcOptions.AllowEmptyInputInBodyModelBinding

**question_id:** `case-config-render-016`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MvcOptions.AllowEmptyInputInBodyModelBinding` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MvcOptions.AllowEmptyInputInBodyModelBinding` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.MvcOptions();
Console.WriteLine(baseline.AllowEmptyInputInBodyModelBinding);
// Observed on .NET 10: False
```

Compare `AllowEmptyInputInBodyModelBinding` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [MvcOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.mvcoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MvcOptions, AllowEmptyInputInBodyModelBinding, configuration`

**Follow-ups:**

- Which registration supplies MvcOptions in your application?
- How could you detect a change to AllowEmptyInputInBodyModelBinding before deploying an upgrade?

## case-config-render-017 --- MvcOptions.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes

**question_id:** `case-config-render-017`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MvcOptions.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MvcOptions.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.MvcOptions();
Console.WriteLine(baseline.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes);
// Observed on .NET 10: False
```

Compare `SuppressImplicitRequiredAttributeForNonNullableReferenceTypes` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [MvcOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.mvcoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MvcOptions, SuppressImplicitRequiredAttributeForNonNullableReferenceTypes, configuration`

**Follow-ups:**

- Which registration supplies MvcOptions in your application?
- How could you detect a change to SuppressImplicitRequiredAttributeForNonNullableReferenceTypes before deploying an upgrade?

## case-config-render-018 --- MvcOptions.SuppressInputFormatterBuffering

**question_id:** `case-config-render-018`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MvcOptions.SuppressInputFormatterBuffering` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MvcOptions.SuppressInputFormatterBuffering` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.MvcOptions();
Console.WriteLine(baseline.SuppressInputFormatterBuffering);
// Observed on .NET 10: False
```

Compare `SuppressInputFormatterBuffering` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [MvcOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.mvcoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MvcOptions, SuppressInputFormatterBuffering, configuration`

**Follow-ups:**

- Which registration supplies MvcOptions in your application?
- How could you detect a change to SuppressInputFormatterBuffering before deploying an upgrade?

## case-config-render-019 --- MvcOptions.SuppressOutputFormatterBuffering

**question_id:** `case-config-render-019`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MvcOptions.SuppressOutputFormatterBuffering` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MvcOptions.SuppressOutputFormatterBuffering` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.MvcOptions();
Console.WriteLine(baseline.SuppressOutputFormatterBuffering);
// Observed on .NET 10: False
```

Compare `SuppressOutputFormatterBuffering` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [MvcOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.mvcoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MvcOptions, SuppressOutputFormatterBuffering, configuration`

**Follow-ups:**

- Which registration supplies MvcOptions in your application?
- How could you detect a change to SuppressOutputFormatterBuffering before deploying an upgrade?

## case-config-render-020 --- MvcOptions.EnableActionInvokers

**question_id:** `case-config-render-020`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MvcOptions.EnableActionInvokers` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MvcOptions.EnableActionInvokers` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.MvcOptions();
Console.WriteLine(baseline.EnableActionInvokers);
// Observed on .NET 10: False
```

Compare `EnableActionInvokers` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [MvcOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.mvcoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MvcOptions, EnableActionInvokers, configuration`

**Follow-ups:**

- Which registration supplies MvcOptions in your application?
- How could you detect a change to EnableActionInvokers before deploying an upgrade?

## case-config-render-021 --- RazorPagesOptions.RootDirectory

**question_id:** `case-config-render-021`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RazorPagesOptions.RootDirectory` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RazorPagesOptions.RootDirectory` is `/Pages` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.RazorPages.RazorPagesOptions();
Console.WriteLine(baseline.RootDirectory);
// Observed on .NET 10: /Pages
```

Compare `RootDirectory` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [RazorPagesOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.razorpages.razorpagesoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RazorPagesOptions, RootDirectory, configuration`

**Follow-ups:**

- Which registration supplies RazorPagesOptions in your application?
- How could you detect a change to RootDirectory before deploying an upgrade?

## case-config-render-022 --- CacheTagHelperOptions.SizeLimit

**question_id:** `case-config-render-022`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CacheTagHelperOptions.SizeLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CacheTagHelperOptions.SizeLimit` is `104857600` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.TagHelpers.CacheTagHelperOptions();
Console.WriteLine(baseline.SizeLimit);
// Observed on .NET 10: 104857600
```

Compare `SizeLimit` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [CacheTagHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.taghelpers.cachetaghelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CacheTagHelperOptions, SizeLimit, configuration`

**Follow-ups:**

- Which registration supplies CacheTagHelperOptions in your application?
- How could you detect a change to SizeLimit before deploying an upgrade?

## case-config-render-023 --- HtmlHelperOptions.Html5DateRenderingMode

**question_id:** `case-config-render-023`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HtmlHelperOptions.Html5DateRenderingMode` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HtmlHelperOptions.Html5DateRenderingMode` is `Rfc3339` (type `Html5DateRenderingMode`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ViewFeatures.HtmlHelperOptions();
Console.WriteLine(baseline.Html5DateRenderingMode);
// Observed on .NET 10: Rfc3339
```

Compare `Html5DateRenderingMode` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [HtmlHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.viewfeatures.htmlhelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HtmlHelperOptions, Html5DateRenderingMode, configuration`

**Follow-ups:**

- Which registration supplies HtmlHelperOptions in your application?
- How could you detect a change to Html5DateRenderingMode before deploying an upgrade?

## case-config-render-024 --- HtmlHelperOptions.IdAttributeDotReplacement

**question_id:** `case-config-render-024`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HtmlHelperOptions.IdAttributeDotReplacement` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HtmlHelperOptions.IdAttributeDotReplacement` is `_` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ViewFeatures.HtmlHelperOptions();
Console.WriteLine(baseline.IdAttributeDotReplacement);
// Observed on .NET 10: _
```

Compare `IdAttributeDotReplacement` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [HtmlHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.viewfeatures.htmlhelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HtmlHelperOptions, IdAttributeDotReplacement, configuration`

**Follow-ups:**

- Which registration supplies HtmlHelperOptions in your application?
- How could you detect a change to IdAttributeDotReplacement before deploying an upgrade?

## case-config-render-025 --- HtmlHelperOptions.ClientValidationEnabled

**question_id:** `case-config-render-025`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HtmlHelperOptions.ClientValidationEnabled` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HtmlHelperOptions.ClientValidationEnabled` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ViewFeatures.HtmlHelperOptions();
Console.WriteLine(baseline.ClientValidationEnabled);
// Observed on .NET 10: True
```

Compare `ClientValidationEnabled` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [HtmlHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.viewfeatures.htmlhelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HtmlHelperOptions, ClientValidationEnabled, configuration`

**Follow-ups:**

- Which registration supplies HtmlHelperOptions in your application?
- How could you detect a change to ClientValidationEnabled before deploying an upgrade?

## case-config-render-026 --- HtmlHelperOptions.ValidationMessageElement

**question_id:** `case-config-render-026`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HtmlHelperOptions.ValidationMessageElement` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HtmlHelperOptions.ValidationMessageElement` is `span` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ViewFeatures.HtmlHelperOptions();
Console.WriteLine(baseline.ValidationMessageElement);
// Observed on .NET 10: span
```

Compare `ValidationMessageElement` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [HtmlHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.viewfeatures.htmlhelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HtmlHelperOptions, ValidationMessageElement, configuration`

**Follow-ups:**

- Which registration supplies HtmlHelperOptions in your application?
- How could you detect a change to ValidationMessageElement before deploying an upgrade?

## case-config-render-027 --- HtmlHelperOptions.ValidationSummaryMessageElement

**question_id:** `case-config-render-027`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HtmlHelperOptions.ValidationSummaryMessageElement` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HtmlHelperOptions.ValidationSummaryMessageElement` is `span` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ViewFeatures.HtmlHelperOptions();
Console.WriteLine(baseline.ValidationSummaryMessageElement);
// Observed on .NET 10: span
```

Compare `ValidationSummaryMessageElement` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [HtmlHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.viewfeatures.htmlhelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HtmlHelperOptions, ValidationSummaryMessageElement, configuration`

**Follow-ups:**

- Which registration supplies HtmlHelperOptions in your application?
- How could you detect a change to ValidationSummaryMessageElement before deploying an upgrade?

## case-config-render-028 --- HtmlHelperOptions.CheckBoxHiddenInputRenderMode

**question_id:** `case-config-render-028`\
**topic_id:** `case-config-render`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HtmlHelperOptions.CheckBoxHiddenInputRenderMode` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HtmlHelperOptions.CheckBoxHiddenInputRenderMode` is `EndOfForm` (type `CheckBoxHiddenInputRenderMode`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Mvc.ViewFeatures.HtmlHelperOptions();
Console.WriteLine(baseline.CheckBoxHiddenInputRenderMode);
// Observed on .NET 10: EndOfForm
```

Compare `CheckBoxHiddenInputRenderMode` on the instance actually consumed by the service. Exercise the endpoint with representative input and a boundary case. Capture the selected endpoint, response and validation errors to separate binding behavior from rendering.

**Official documentation**

- [HtmlHelperOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.viewfeatures.htmlhelperoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HtmlHelperOptions, CheckBoxHiddenInputRenderMode, configuration`

**Follow-ups:**

- Which registration supplies HtmlHelperOptions in your application?
- How could you detect a change to CheckBoxHiddenInputRenderMode before deploying an upgrade?


## case-config-render-incident-01 --- A JSON view emits PascalCase fields

**question_id:** `case-config-render-incident-01`\
**topic_id:** `case-config-render`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A JSON view emits PascalCase fields. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
options.JsonSerializerOptions.PropertyNamingPolicy=null;
```

**Answer**

The serializer preserves CLR member names. Set the MVC JSON naming contract explicitly.

**Real-world example**

```text
options.JsonSerializerOptions.PropertyNamingPolicy=JsonNamingPolicy.CamelCase;
```

**Regression check** — Assert orderId appears in the rendered JSON. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [JsonOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.jsonoptions)

**Keywords:** `ASP.NET Core configuration - render, scenario, case, fields`

**Follow-ups:**

- What changes if one field has a custom JSON name?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET Core configuration - request
**topic_id:** `case-config-request`
**priority:** `Strong`

## case-config-request-001 --- CookiePolicyOptions.MinimumSameSitePolicy

**question_id:** `case-config-request-001`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookiePolicyOptions.MinimumSameSitePolicy` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookiePolicyOptions.MinimumSameSitePolicy` is `Unspecified` (type `SameSiteMode`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.CookiePolicyOptions();
Console.WriteLine(baseline.MinimumSameSitePolicy);
// Observed on .NET 10: Unspecified
```

Compare `MinimumSameSitePolicy` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookiePolicyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.cookiepolicyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookiePolicyOptions, MinimumSameSitePolicy, configuration`

**Follow-ups:**

- Which registration supplies CookiePolicyOptions in your application?
- How could you detect a change to MinimumSameSitePolicy before deploying an upgrade?

## case-config-request-002 --- CookiePolicyOptions.HttpOnly

**question_id:** `case-config-request-002`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookiePolicyOptions.HttpOnly` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookiePolicyOptions.HttpOnly` is `None` (type `HttpOnlyPolicy`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.CookiePolicyOptions();
Console.WriteLine(baseline.HttpOnly);
// Observed on .NET 10: None
```

Compare `HttpOnly` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookiePolicyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.cookiepolicyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookiePolicyOptions, HttpOnly, configuration`

**Follow-ups:**

- Which registration supplies CookiePolicyOptions in your application?
- How could you detect a change to HttpOnly before deploying an upgrade?

## case-config-request-003 --- CookiePolicyOptions.Secure

**question_id:** `case-config-request-003`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookiePolicyOptions.Secure` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookiePolicyOptions.Secure` is `None` (type `CookieSecurePolicy`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.CookiePolicyOptions();
Console.WriteLine(baseline.Secure);
// Observed on .NET 10: None
```

Compare `Secure` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookiePolicyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.cookiepolicyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookiePolicyOptions, Secure, configuration`

**Follow-ups:**

- Which registration supplies CookiePolicyOptions in your application?
- How could you detect a change to Secure before deploying an upgrade?

## case-config-request-004 --- CookiePolicyOptions.ConsentCookieValue

**question_id:** `case-config-request-004`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookiePolicyOptions.ConsentCookieValue` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookiePolicyOptions.ConsentCookieValue` is `yes` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.CookiePolicyOptions();
Console.WriteLine(baseline.ConsentCookieValue);
// Observed on .NET 10: yes
```

Compare `ConsentCookieValue` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookiePolicyOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.cookiepolicyoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookiePolicyOptions, ConsentCookieValue, configuration`

**Follow-ups:**

- Which registration supplies CookiePolicyOptions in your application?
- How could you detect a change to ConsentCookieValue before deploying an upgrade?

## case-config-request-005 --- KeyManagementOptions.AutoGenerateKeys

**question_id:** `case-config-request-005`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KeyManagementOptions.AutoGenerateKeys` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KeyManagementOptions.AutoGenerateKeys` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.DataProtection.KeyManagement.KeyManagementOptions();
Console.WriteLine(baseline.AutoGenerateKeys);
// Observed on .NET 10: True
```

Compare `AutoGenerateKeys` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KeyManagementOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.dataprotection.keymanagement.keymanagementoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KeyManagementOptions, AutoGenerateKeys, configuration`

**Follow-ups:**

- Which registration supplies KeyManagementOptions in your application?
- How could you detect a change to AutoGenerateKeys before deploying an upgrade?

## case-config-request-006 --- KeyManagementOptions.NewKeyLifetime

**question_id:** `case-config-request-006`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KeyManagementOptions.NewKeyLifetime` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KeyManagementOptions.NewKeyLifetime` is `90.00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.DataProtection.KeyManagement.KeyManagementOptions();
Console.WriteLine(baseline.NewKeyLifetime);
// Observed on .NET 10: 90.00:00:00
```

Compare `NewKeyLifetime` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KeyManagementOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.dataprotection.keymanagement.keymanagementoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KeyManagementOptions, NewKeyLifetime, configuration`

**Follow-ups:**

- Which registration supplies KeyManagementOptions in your application?
- How could you detect a change to NewKeyLifetime before deploying an upgrade?

## case-config-request-007 --- DeveloperExceptionPageOptions.SourceCodeLineCount

**question_id:** `case-config-request-007`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `DeveloperExceptionPageOptions.SourceCodeLineCount` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `DeveloperExceptionPageOptions.SourceCodeLineCount` is `6` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.DeveloperExceptionPageOptions();
Console.WriteLine(baseline.SourceCodeLineCount);
// Observed on .NET 10: 6
```

Compare `SourceCodeLineCount` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [DeveloperExceptionPageOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.developerexceptionpageoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `DeveloperExceptionPageOptions, SourceCodeLineCount, configuration`

**Follow-ups:**

- Which registration supplies DeveloperExceptionPageOptions in your application?
- How could you detect a change to SourceCodeLineCount before deploying an upgrade?

## case-config-request-008 --- ExceptionHandlerOptions.CreateScopeForErrors

**question_id:** `case-config-request-008`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ExceptionHandlerOptions.CreateScopeForErrors` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ExceptionHandlerOptions.CreateScopeForErrors` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ExceptionHandlerOptions();
Console.WriteLine(baseline.CreateScopeForErrors);
// Observed on .NET 10: False
```

Compare `CreateScopeForErrors` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ExceptionHandlerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.exceptionhandleroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ExceptionHandlerOptions, CreateScopeForErrors, configuration`

**Follow-ups:**

- Which registration supplies ExceptionHandlerOptions in your application?
- How could you detect a change to CreateScopeForErrors before deploying an upgrade?

## case-config-request-009 --- ExceptionHandlerOptions.AllowStatusCode404Response

**question_id:** `case-config-request-009`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ExceptionHandlerOptions.AllowStatusCode404Response` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ExceptionHandlerOptions.AllowStatusCode404Response` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ExceptionHandlerOptions();
Console.WriteLine(baseline.AllowStatusCode404Response);
// Observed on .NET 10: False
```

Compare `AllowStatusCode404Response` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ExceptionHandlerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.exceptionhandleroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ExceptionHandlerOptions, AllowStatusCode404Response, configuration`

**Follow-ups:**

- Which registration supplies ExceptionHandlerOptions in your application?
- How could you detect a change to AllowStatusCode404Response before deploying an upgrade?

## case-config-request-010 --- StatusCodePagesOptions.CreateScopeForStatusCodePages

**question_id:** `case-config-request-010`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `StatusCodePagesOptions.CreateScopeForStatusCodePages` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `StatusCodePagesOptions.CreateScopeForStatusCodePages` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.StatusCodePagesOptions();
Console.WriteLine(baseline.CreateScopeForStatusCodePages);
// Observed on .NET 10: False
```

Compare `CreateScopeForStatusCodePages` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [StatusCodePagesOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.statuscodepagesoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `StatusCodePagesOptions, CreateScopeForStatusCodePages, configuration`

**Follow-ups:**

- Which registration supplies StatusCodePagesOptions in your application?
- How could you detect a change to CreateScopeForStatusCodePages before deploying an upgrade?

## case-config-request-011 --- NamedPipeTransportOptions.ListenerQueueCount

**question_id:** `case-config-request-011`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `NamedPipeTransportOptions.ListenerQueueCount` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `NamedPipeTransportOptions.ListenerQueueCount` is machine-dependent: `Math.Min(Environment.ProcessorCount, 16)` (type `Int32`). A 12-core host reports `12` and a 4-core container reports `4`, so record the value on the hardware that runs the service rather than copying a number from a developer workstation. A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Transport.NamedPipes.NamedPipeTransportOptions();
Console.WriteLine(baseline.ListenerQueueCount);
// Observed on .NET 10: Math.Min(Environment.ProcessorCount, 16), e.g. 12 on 12 cores, 4 on 4 cores
```

Compare `ListenerQueueCount` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [NamedPipeTransportOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.transport.namedpipes.namedpipetransportoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `NamedPipeTransportOptions, ListenerQueueCount, configuration`

**Follow-ups:**

- Which registration supplies NamedPipeTransportOptions in your application?
- How could you detect a change to ListenerQueueCount before deploying an upgrade?

## case-config-request-012 --- NamedPipeTransportOptions.CurrentUserOnly

**question_id:** `case-config-request-012`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `NamedPipeTransportOptions.CurrentUserOnly` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `NamedPipeTransportOptions.CurrentUserOnly` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Transport.NamedPipes.NamedPipeTransportOptions();
Console.WriteLine(baseline.CurrentUserOnly);
// Observed on .NET 10: True
```

Compare `CurrentUserOnly` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [NamedPipeTransportOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.transport.namedpipes.namedpipetransportoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `NamedPipeTransportOptions, CurrentUserOnly, configuration`

**Follow-ups:**

- Which registration supplies NamedPipeTransportOptions in your application?
- How could you detect a change to CurrentUserOnly before deploying an upgrade?

## case-config-request-013 --- MapOptions.PreserveMatchedPathSegment

**question_id:** `case-config-request-013`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `MapOptions.PreserveMatchedPathSegment` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `MapOptions.PreserveMatchedPathSegment` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.Extensions.MapOptions();
Console.WriteLine(baseline.PreserveMatchedPathSegment);
// Observed on .NET 10: False
```

Compare `PreserveMatchedPathSegment` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [MapOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.extensions.mapoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `MapOptions, PreserveMatchedPathSegment, configuration`

**Follow-ups:**

- Which registration supplies MapOptions in your application?
- How could you detect a change to PreserveMatchedPathSegment before deploying an upgrade?

## case-config-request-014 --- FormOptions.BufferBody

**question_id:** `case-config-request-014`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `FormOptions.BufferBody` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `FormOptions.BufferBody` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Features.FormOptions();
Console.WriteLine(baseline.BufferBody);
// Observed on .NET 10: False
```

Compare `BufferBody` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [FormOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.features.formoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `FormOptions, BufferBody, configuration`

**Follow-ups:**

- Which registration supplies FormOptions in your application?
- How could you detect a change to BufferBody before deploying an upgrade?

## case-config-request-015 --- FormOptions.MemoryBufferThreshold

**question_id:** `case-config-request-015`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `FormOptions.MemoryBufferThreshold` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `FormOptions.MemoryBufferThreshold` is `65536` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Features.FormOptions();
Console.WriteLine(baseline.MemoryBufferThreshold);
// Observed on .NET 10: 65536
```

Compare `MemoryBufferThreshold` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [FormOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.features.formoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `FormOptions, MemoryBufferThreshold, configuration`

**Follow-ups:**

- Which registration supplies FormOptions in your application?
- How could you detect a change to MemoryBufferThreshold before deploying an upgrade?

## case-config-request-016 --- FormOptions.BufferBodyLengthLimit

**question_id:** `case-config-request-016`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `FormOptions.BufferBodyLengthLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `FormOptions.BufferBodyLengthLimit` is `134217728` (type `Int64`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Features.FormOptions();
Console.WriteLine(baseline.BufferBodyLengthLimit);
// Observed on .NET 10: 134217728
```

Compare `BufferBodyLengthLimit` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [FormOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.features.formoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `FormOptions, BufferBodyLengthLimit, configuration`

**Follow-ups:**

- Which registration supplies FormOptions in your application?
- How could you detect a change to BufferBodyLengthLimit before deploying an upgrade?

## case-config-request-017 --- FormOptions.ValueCountLimit

**question_id:** `case-config-request-017`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `FormOptions.ValueCountLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `FormOptions.ValueCountLimit` is `1024` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Features.FormOptions();
Console.WriteLine(baseline.ValueCountLimit);
// Observed on .NET 10: 1024
```

Compare `ValueCountLimit` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [FormOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.features.formoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `FormOptions, ValueCountLimit, configuration`

**Follow-ups:**

- Which registration supplies FormOptions in your application?
- How could you detect a change to ValueCountLimit before deploying an upgrade?

## case-config-request-018 --- FormOptions.KeyLengthLimit

**question_id:** `case-config-request-018`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `FormOptions.KeyLengthLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `FormOptions.KeyLengthLimit` is `2048` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Features.FormOptions();
Console.WriteLine(baseline.KeyLengthLimit);
// Observed on .NET 10: 2048
```

Compare `KeyLengthLimit` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [FormOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.features.formoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `FormOptions, KeyLengthLimit, configuration`

**Follow-ups:**

- Which registration supplies FormOptions in your application?
- How could you detect a change to KeyLengthLimit before deploying an upgrade?

## case-config-request-019 --- FormOptions.ValueLengthLimit

**question_id:** `case-config-request-019`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `FormOptions.ValueLengthLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `FormOptions.ValueLengthLimit` is `4194304` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.Features.FormOptions();
Console.WriteLine(baseline.ValueLengthLimit);
// Observed on .NET 10: 4194304
```

Compare `ValueLengthLimit` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [FormOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.features.formoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `FormOptions, ValueLengthLimit, configuration`

**Follow-ups:**

- Which registration supplies FormOptions in your application?
- How could you detect a change to ValueLengthLimit before deploying an upgrade?

## case-config-request-020 --- RequestDelegateFactoryOptions.ThrowOnBadRequest

**question_id:** `case-config-request-020`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RequestDelegateFactoryOptions.ThrowOnBadRequest` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RequestDelegateFactoryOptions.ThrowOnBadRequest` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.RequestDelegateFactoryOptions();
Console.WriteLine(baseline.ThrowOnBadRequest);
// Observed on .NET 10: False
```

Compare `ThrowOnBadRequest` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RequestDelegateFactoryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.requestdelegatefactoryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RequestDelegateFactoryOptions, ThrowOnBadRequest, configuration`

**Follow-ups:**

- Which registration supplies RequestDelegateFactoryOptions in your application?
- How could you detect a change to ThrowOnBadRequest before deploying an upgrade?

## case-config-request-021 --- RequestDelegateFactoryOptions.DisableInferBodyFromParameters

**question_id:** `case-config-request-021`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RequestDelegateFactoryOptions.DisableInferBodyFromParameters` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RequestDelegateFactoryOptions.DisableInferBodyFromParameters` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.RequestDelegateFactoryOptions();
Console.WriteLine(baseline.DisableInferBodyFromParameters);
// Observed on .NET 10: False
```

Compare `DisableInferBodyFromParameters` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RequestDelegateFactoryOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.requestdelegatefactoryoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RequestDelegateFactoryOptions, DisableInferBodyFromParameters, configuration`

**Follow-ups:**

- Which registration supplies RequestDelegateFactoryOptions in your application?
- How could you detect a change to DisableInferBodyFromParameters before deploying an upgrade?

## case-config-request-022 --- CookieOptions.Path

**question_id:** `case-config-request-022`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieOptions.Path` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieOptions.Path` is `/` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.CookieOptions();
Console.WriteLine(baseline.Path);
// Observed on .NET 10: /
```

Compare `Path` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookieOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.cookieoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieOptions, Path, configuration`

**Follow-ups:**

- Which registration supplies CookieOptions in your application?
- How could you detect a change to Path before deploying an upgrade?

## case-config-request-023 --- CookieOptions.Secure

**question_id:** `case-config-request-023`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieOptions.Secure` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieOptions.Secure` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.CookieOptions();
Console.WriteLine(baseline.Secure);
// Observed on .NET 10: False
```

Compare `Secure` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookieOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.cookieoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieOptions, Secure, configuration`

**Follow-ups:**

- Which registration supplies CookieOptions in your application?
- How could you detect a change to Secure before deploying an upgrade?

## case-config-request-024 --- CookieOptions.SameSite

**question_id:** `case-config-request-024`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieOptions.SameSite` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieOptions.SameSite` is `Unspecified` (type `SameSiteMode`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.CookieOptions();
Console.WriteLine(baseline.SameSite);
// Observed on .NET 10: Unspecified
```

Compare `SameSite` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookieOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.cookieoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieOptions, SameSite, configuration`

**Follow-ups:**

- Which registration supplies CookieOptions in your application?
- How could you detect a change to SameSite before deploying an upgrade?

## case-config-request-025 --- CookieOptions.HttpOnly

**question_id:** `case-config-request-025`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieOptions.HttpOnly` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieOptions.HttpOnly` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.CookieOptions();
Console.WriteLine(baseline.HttpOnly);
// Observed on .NET 10: False
```

Compare `HttpOnly` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookieOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.cookieoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieOptions, HttpOnly, configuration`

**Follow-ups:**

- Which registration supplies CookieOptions in your application?
- How could you detect a change to HttpOnly before deploying an upgrade?

## case-config-request-026 --- CookieOptions.IsEssential

**question_id:** `case-config-request-026`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CookieOptions.IsEssential` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CookieOptions.IsEssential` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Http.CookieOptions();
Console.WriteLine(baseline.IsEssential);
// Observed on .NET 10: False
```

Compare `IsEssential` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CookieOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.cookieoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CookieOptions, IsEssential, configuration`

**Follow-ups:**

- Which registration supplies CookieOptions in your application?
- How could you detect a change to IsEssential before deploying an upgrade?

## case-config-request-027 --- HttpLoggingOptions.LoggingFields

**question_id:** `case-config-request-027`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpLoggingOptions.LoggingFields` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpLoggingOptions.LoggingFields` is `RequestPropertiesAndHeaders, ResponsePropertiesAndHeaders` (type `HttpLoggingFields`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.HttpLoggingOptions();
Console.WriteLine(baseline.LoggingFields);
// Observed on .NET 10: RequestPropertiesAndHeaders, ResponsePropertiesAndHeaders
```

Compare `LoggingFields` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HttpLoggingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.httploggingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpLoggingOptions, LoggingFields, configuration`

**Follow-ups:**

- Which registration supplies HttpLoggingOptions in your application?
- How could you detect a change to LoggingFields before deploying an upgrade?

## case-config-request-028 --- HttpLoggingOptions.RequestBodyLogLimit

**question_id:** `case-config-request-028`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpLoggingOptions.RequestBodyLogLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpLoggingOptions.RequestBodyLogLimit` is `32768` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.HttpLoggingOptions();
Console.WriteLine(baseline.RequestBodyLogLimit);
// Observed on .NET 10: 32768
```

Compare `RequestBodyLogLimit` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HttpLoggingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.httploggingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpLoggingOptions, RequestBodyLogLimit, configuration`

**Follow-ups:**

- Which registration supplies HttpLoggingOptions in your application?
- How could you detect a change to RequestBodyLogLimit before deploying an upgrade?

## case-config-request-029 --- HttpLoggingOptions.ResponseBodyLogLimit

**question_id:** `case-config-request-029`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpLoggingOptions.ResponseBodyLogLimit` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpLoggingOptions.ResponseBodyLogLimit` is `32768` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.HttpLoggingOptions();
Console.WriteLine(baseline.ResponseBodyLogLimit);
// Observed on .NET 10: 32768
```

Compare `ResponseBodyLogLimit` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HttpLoggingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.httploggingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpLoggingOptions, ResponseBodyLogLimit, configuration`

**Follow-ups:**

- Which registration supplies HttpLoggingOptions in your application?
- How could you detect a change to ResponseBodyLogLimit before deploying an upgrade?

## case-config-request-030 --- HttpLoggingOptions.CombineLogs

**question_id:** `case-config-request-030`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpLoggingOptions.CombineLogs` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpLoggingOptions.CombineLogs` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpLogging.HttpLoggingOptions();
Console.WriteLine(baseline.CombineLogs);
// Observed on .NET 10: False
```

Compare `CombineLogs` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HttpLoggingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httplogging.httploggingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpLoggingOptions, CombineLogs, configuration`

**Follow-ups:**

- Which registration supplies HttpLoggingOptions in your application?
- How could you detect a change to CombineLogs before deploying an upgrade?

## case-config-request-031 --- CertificateForwardingOptions.CertificateHeader

**question_id:** `case-config-request-031`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `CertificateForwardingOptions.CertificateHeader` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `CertificateForwardingOptions.CertificateHeader` is `X-Client-Cert` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpOverrides.CertificateForwardingOptions();
Console.WriteLine(baseline.CertificateHeader);
// Observed on .NET 10: X-Client-Cert
```

Compare `CertificateHeader` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [CertificateForwardingOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httpoverrides.certificateforwardingoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `CertificateForwardingOptions, CertificateHeader, configuration`

**Follow-ups:**

- Which registration supplies CertificateForwardingOptions in your application?
- How could you detect a change to CertificateHeader before deploying an upgrade?

## case-config-request-032 --- ForwardedHeadersOptions.ForwardedForHeaderName

**question_id:** `case-config-request-032`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ForwardedHeadersOptions.ForwardedForHeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ForwardedHeadersOptions.ForwardedForHeaderName` is `X-Forwarded-For` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ForwardedHeadersOptions();
Console.WriteLine(baseline.ForwardedForHeaderName);
// Observed on .NET 10: X-Forwarded-For
```

Compare `ForwardedForHeaderName` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ForwardedHeadersOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.forwardedheadersoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ForwardedHeadersOptions, ForwardedForHeaderName, configuration`

**Follow-ups:**

- Which registration supplies ForwardedHeadersOptions in your application?
- How could you detect a change to ForwardedForHeaderName before deploying an upgrade?

## case-config-request-033 --- ForwardedHeadersOptions.ForwardedHostHeaderName

**question_id:** `case-config-request-033`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ForwardedHeadersOptions.ForwardedHostHeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ForwardedHeadersOptions.ForwardedHostHeaderName` is `X-Forwarded-Host` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ForwardedHeadersOptions();
Console.WriteLine(baseline.ForwardedHostHeaderName);
// Observed on .NET 10: X-Forwarded-Host
```

Compare `ForwardedHostHeaderName` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ForwardedHeadersOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.forwardedheadersoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ForwardedHeadersOptions, ForwardedHostHeaderName, configuration`

**Follow-ups:**

- Which registration supplies ForwardedHeadersOptions in your application?
- How could you detect a change to ForwardedHostHeaderName before deploying an upgrade?

## case-config-request-034 --- ForwardedHeadersOptions.ForwardedProtoHeaderName

**question_id:** `case-config-request-034`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ForwardedHeadersOptions.ForwardedProtoHeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ForwardedHeadersOptions.ForwardedProtoHeaderName` is `X-Forwarded-Proto` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ForwardedHeadersOptions();
Console.WriteLine(baseline.ForwardedProtoHeaderName);
// Observed on .NET 10: X-Forwarded-Proto
```

Compare `ForwardedProtoHeaderName` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ForwardedHeadersOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.forwardedheadersoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ForwardedHeadersOptions, ForwardedProtoHeaderName, configuration`

**Follow-ups:**

- Which registration supplies ForwardedHeadersOptions in your application?
- How could you detect a change to ForwardedProtoHeaderName before deploying an upgrade?

## case-config-request-035 --- ForwardedHeadersOptions.ForwardedPrefixHeaderName

**question_id:** `case-config-request-035`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ForwardedHeadersOptions.ForwardedPrefixHeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ForwardedHeadersOptions.ForwardedPrefixHeaderName` is `X-Forwarded-Prefix` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ForwardedHeadersOptions();
Console.WriteLine(baseline.ForwardedPrefixHeaderName);
// Observed on .NET 10: X-Forwarded-Prefix
```

Compare `ForwardedPrefixHeaderName` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ForwardedHeadersOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.forwardedheadersoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ForwardedHeadersOptions, ForwardedPrefixHeaderName, configuration`

**Follow-ups:**

- Which registration supplies ForwardedHeadersOptions in your application?
- How could you detect a change to ForwardedPrefixHeaderName before deploying an upgrade?

## case-config-request-036 --- ForwardedHeadersOptions.OriginalForHeaderName

**question_id:** `case-config-request-036`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ForwardedHeadersOptions.OriginalForHeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ForwardedHeadersOptions.OriginalForHeaderName` is `X-Original-For` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ForwardedHeadersOptions();
Console.WriteLine(baseline.OriginalForHeaderName);
// Observed on .NET 10: X-Original-For
```

Compare `OriginalForHeaderName` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ForwardedHeadersOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.forwardedheadersoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ForwardedHeadersOptions, OriginalForHeaderName, configuration`

**Follow-ups:**

- Which registration supplies ForwardedHeadersOptions in your application?
- How could you detect a change to OriginalForHeaderName before deploying an upgrade?

## case-config-request-037 --- ForwardedHeadersOptions.OriginalHostHeaderName

**question_id:** `case-config-request-037`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `ForwardedHeadersOptions.OriginalHostHeaderName` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `ForwardedHeadersOptions.OriginalHostHeaderName` is `X-Original-Host` (type `String`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Builder.ForwardedHeadersOptions();
Console.WriteLine(baseline.OriginalHostHeaderName);
// Observed on .NET 10: X-Original-Host
```

Compare `OriginalHostHeaderName` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [ForwardedHeadersOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.forwardedheadersoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `ForwardedHeadersOptions, OriginalHostHeaderName, configuration`

**Follow-ups:**

- Which registration supplies ForwardedHeadersOptions in your application?
- How could you detect a change to OriginalHostHeaderName before deploying an upgrade?

## case-config-request-038 --- HstsOptions.MaxAge

**question_id:** `case-config-request-038`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HstsOptions.MaxAge` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HstsOptions.MaxAge` is `30.00:00:00` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpsPolicy.HstsOptions();
Console.WriteLine(baseline.MaxAge);
// Observed on .NET 10: 30.00:00:00
```

Compare `MaxAge` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HstsOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httpspolicy.hstsoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HstsOptions, MaxAge, configuration`

**Follow-ups:**

- Which registration supplies HstsOptions in your application?
- How could you detect a change to MaxAge before deploying an upgrade?

## case-config-request-039 --- HstsOptions.IncludeSubDomains

**question_id:** `case-config-request-039`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HstsOptions.IncludeSubDomains` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HstsOptions.IncludeSubDomains` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpsPolicy.HstsOptions();
Console.WriteLine(baseline.IncludeSubDomains);
// Observed on .NET 10: False
```

Compare `IncludeSubDomains` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HstsOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httpspolicy.hstsoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HstsOptions, IncludeSubDomains, configuration`

**Follow-ups:**

- Which registration supplies HstsOptions in your application?
- How could you detect a change to IncludeSubDomains before deploying an upgrade?

## case-config-request-040 --- HstsOptions.Preload

**question_id:** `case-config-request-040`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HstsOptions.Preload` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HstsOptions.Preload` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpsPolicy.HstsOptions();
Console.WriteLine(baseline.Preload);
// Observed on .NET 10: False
```

Compare `Preload` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HstsOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httpspolicy.hstsoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HstsOptions, Preload, configuration`

**Follow-ups:**

- Which registration supplies HstsOptions in your application?
- How could you detect a change to Preload before deploying an upgrade?

## case-config-request-041 --- HttpsRedirectionOptions.RedirectStatusCode

**question_id:** `case-config-request-041`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `HttpsRedirectionOptions.RedirectStatusCode` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `HttpsRedirectionOptions.RedirectStatusCode` is `307` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.HttpsPolicy.HttpsRedirectionOptions();
Console.WriteLine(baseline.RedirectStatusCode);
// Observed on .NET 10: 307
```

Compare `RedirectStatusCode` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [HttpsRedirectionOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.httpspolicy.httpsredirectionoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `HttpsRedirectionOptions, RedirectStatusCode, configuration`

**Follow-ups:**

- Which registration supplies HttpsRedirectionOptions in your application?
- How could you detect a change to RedirectStatusCode before deploying an upgrade?

## case-config-request-042 --- RateLimiterOptions.RejectionStatusCode

**question_id:** `case-config-request-042`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RateLimiterOptions.RejectionStatusCode` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RateLimiterOptions.RejectionStatusCode` is `503` (type `Int32`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.RateLimiting.RateLimiterOptions();
Console.WriteLine(baseline.RejectionStatusCode);
// Observed on .NET 10: 503
```

Compare `RejectionStatusCode` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RateLimiterOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.ratelimiting.ratelimiteroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RateLimiterOptions, RejectionStatusCode, configuration`

**Follow-ups:**

- Which registration supplies RateLimiterOptions in your application?
- How could you detect a change to RejectionStatusCode before deploying an upgrade?

## case-config-request-043 --- RouteHandlerOptions.ThrowOnBadRequest

**question_id:** `case-config-request-043`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RouteHandlerOptions.ThrowOnBadRequest` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RouteHandlerOptions.ThrowOnBadRequest` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Routing.RouteHandlerOptions();
Console.WriteLine(baseline.ThrowOnBadRequest);
// Observed on .NET 10: False
```

Compare `ThrowOnBadRequest` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RouteHandlerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routehandleroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RouteHandlerOptions, ThrowOnBadRequest, configuration`

**Follow-ups:**

- Which registration supplies RouteHandlerOptions in your application?
- How could you detect a change to ThrowOnBadRequest before deploying an upgrade?

## case-config-request-044 --- RouteOptions.LowercaseUrls

**question_id:** `case-config-request-044`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RouteOptions.LowercaseUrls` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RouteOptions.LowercaseUrls` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Routing.RouteOptions();
Console.WriteLine(baseline.LowercaseUrls);
// Observed on .NET 10: False
```

Compare `LowercaseUrls` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RouteOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routeoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RouteOptions, LowercaseUrls, configuration`

**Follow-ups:**

- Which registration supplies RouteOptions in your application?
- How could you detect a change to LowercaseUrls before deploying an upgrade?

## case-config-request-045 --- RouteOptions.LowercaseQueryStrings

**question_id:** `case-config-request-045`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RouteOptions.LowercaseQueryStrings` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RouteOptions.LowercaseQueryStrings` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Routing.RouteOptions();
Console.WriteLine(baseline.LowercaseQueryStrings);
// Observed on .NET 10: False
```

Compare `LowercaseQueryStrings` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RouteOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routeoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RouteOptions, LowercaseQueryStrings, configuration`

**Follow-ups:**

- Which registration supplies RouteOptions in your application?
- How could you detect a change to LowercaseQueryStrings before deploying an upgrade?

## case-config-request-046 --- RouteOptions.AppendTrailingSlash

**question_id:** `case-config-request-046`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RouteOptions.AppendTrailingSlash` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RouteOptions.AppendTrailingSlash` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Routing.RouteOptions();
Console.WriteLine(baseline.AppendTrailingSlash);
// Observed on .NET 10: False
```

Compare `AppendTrailingSlash` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RouteOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routeoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RouteOptions, AppendTrailingSlash, configuration`

**Follow-ups:**

- Which registration supplies RouteOptions in your application?
- How could you detect a change to AppendTrailingSlash before deploying an upgrade?

## case-config-request-047 --- RouteOptions.SuppressCheckForUnhandledSecurityMetadata

**question_id:** `case-config-request-047`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `RouteOptions.SuppressCheckForUnhandledSecurityMetadata` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `RouteOptions.SuppressCheckForUnhandledSecurityMetadata` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Routing.RouteOptions();
Console.WriteLine(baseline.SuppressCheckForUnhandledSecurityMetadata);
// Observed on .NET 10: False
```

Compare `SuppressCheckForUnhandledSecurityMetadata` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [RouteOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routeoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `RouteOptions, SuppressCheckForUnhandledSecurityMetadata, configuration`

**Follow-ups:**

- Which registration supplies RouteOptions in your application?
- How could you detect a change to SuppressCheckForUnhandledSecurityMetadata before deploying an upgrade?

## case-config-request-048 --- TlsHandshakeCallbackOptions.HandshakeTimeout

**question_id:** `case-config-request-048`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `TlsHandshakeCallbackOptions.HandshakeTimeout` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `TlsHandshakeCallbackOptions.HandshakeTimeout` is `00:00:10` (type `TimeSpan`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Https.TlsHandshakeCallbackOptions();
Console.WriteLine(baseline.HandshakeTimeout);
// Observed on .NET 10: 00:00:10
```

Compare `HandshakeTimeout` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [TlsHandshakeCallbackOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.https.tlshandshakecallbackoptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `TlsHandshakeCallbackOptions, HandshakeTimeout, configuration`

**Follow-ups:**

- Which registration supplies TlsHandshakeCallbackOptions in your application?
- How could you detect a change to HandshakeTimeout before deploying an upgrade?

## case-config-request-049 --- KestrelServerOptions.AllowHostHeaderOverride

**question_id:** `case-config-request-049`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KestrelServerOptions.AllowHostHeaderOverride` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KestrelServerOptions.AllowHostHeaderOverride` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions();
Console.WriteLine(baseline.AllowHostHeaderOverride);
// Observed on .NET 10: False
```

Compare `AllowHostHeaderOverride` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KestrelServerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.core.kestrelserveroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KestrelServerOptions, AllowHostHeaderOverride, configuration`

**Follow-ups:**

- Which registration supplies KestrelServerOptions in your application?
- How could you detect a change to AllowHostHeaderOverride before deploying an upgrade?

## case-config-request-050 --- KestrelServerOptions.AddServerHeader

**question_id:** `case-config-request-050`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KestrelServerOptions.AddServerHeader` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KestrelServerOptions.AddServerHeader` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions();
Console.WriteLine(baseline.AddServerHeader);
// Observed on .NET 10: True
```

Compare `AddServerHeader` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KestrelServerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.core.kestrelserveroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KestrelServerOptions, AddServerHeader, configuration`

**Follow-ups:**

- Which registration supplies KestrelServerOptions in your application?
- How could you detect a change to AddServerHeader before deploying an upgrade?

## case-config-request-051 --- KestrelServerOptions.AllowResponseHeaderCompression

**question_id:** `case-config-request-051`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KestrelServerOptions.AllowResponseHeaderCompression` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KestrelServerOptions.AllowResponseHeaderCompression` is `True` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions();
Console.WriteLine(baseline.AllowResponseHeaderCompression);
// Observed on .NET 10: True
```

Compare `AllowResponseHeaderCompression` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KestrelServerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.core.kestrelserveroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KestrelServerOptions, AllowResponseHeaderCompression, configuration`

**Follow-ups:**

- Which registration supplies KestrelServerOptions in your application?
- How could you detect a change to AllowResponseHeaderCompression before deploying an upgrade?

## case-config-request-052 --- KestrelServerOptions.AllowSynchronousIO

**question_id:** `case-config-request-052`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KestrelServerOptions.AllowSynchronousIO` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KestrelServerOptions.AllowSynchronousIO` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions();
Console.WriteLine(baseline.AllowSynchronousIO);
// Observed on .NET 10: False
```

Compare `AllowSynchronousIO` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KestrelServerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.core.kestrelserveroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KestrelServerOptions, AllowSynchronousIO, configuration`

**Follow-ups:**

- Which registration supplies KestrelServerOptions in your application?
- How could you detect a change to AllowSynchronousIO before deploying an upgrade?

## case-config-request-053 --- KestrelServerOptions.DisableStringReuse

**question_id:** `case-config-request-053`\
**topic_id:** `case-config-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

During a .NET 10 upgrade, how would you establish the initial value of `KestrelServerOptions.DisableStringReuse` and determine whether the running service uses that value? Assume a fresh instance before host configuration.

**Answer**

The constructor baseline for `KestrelServerOptions.DisableStringReuse` is `False` (type `Boolean`). A fresh instance isolates framework initialization. It cannot tell you which overrides the application applies.

**Real-world example** — add a baseline probe to a console project referencing Microsoft.AspNetCore.App.

```csharp
var baseline = new global::Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions();
Console.WriteLine(baseline.DisableStringReuse);
// Observed on .NET 10: False
```

Compare `DisableStringReuse` on the instance actually consumed by the service. Replay a single request against the configured server and then through the proxy. Compare the response and server logs to locate which hop actually applied the policy.

**Official documentation**

- [KestrelServerOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.core.kestrelserveroptions)
- [Options in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:** `KestrelServerOptions, DisableStringReuse, configuration`

**Follow-ups:**

- Which registration supplies KestrelServerOptions in your application?
- How could you detect a change to DisableStringReuse before deploying an upgrade?

## case-config-request-incident-01 --- A valid multipart upload fails before model binding

**question_id:** `case-config-request-incident-01`\
**topic_id:** `case-config-request`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A valid multipart upload fails before model binding. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
options.MultipartBodyLengthLimit=1024;
```

**Answer**

The form reader rejects a 2 MiB section before the action executes. Set a bounded section limit consistent with server and proxy limits.

**Real-world example**

```text
options.MultipartBodyLengthLimit=3*1024*1024;
```

**Regression check** — Accept 2 MiB and reject 4 MiB. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [NamedPipeTransportOptions properties](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.server.kestrel.transport.namedpipes.namedpipetransportoptions)

**Keywords:** `ASP.NET Core configuration - request, scenario, model, binding`

**Follow-ups:**

- What changes if the proxy limit is lower?
- What would a caller relying on the previous behavior need to change?
