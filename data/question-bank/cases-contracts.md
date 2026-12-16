# TOPIC --- Streams, networking and tasks - failure analysis
**topic_id:** `case-fault-dn-io`
**priority:** `Strong`

## case-fault-dn-io-001 --- File.Move

**question_id:** `case-fault-dn-io-001`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `File.Move(sourceFileName, destFileName)` (parameter names shown). The API reference still lists `NotSupportedException` for the condition below. Predict what the test actually observes on .NET 10, explain why, and describe a control test.

> sourceFileName or destFileName is in an invalid format.

**Answer**

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system. On Linux a colon is a legal file-name character, so the call succeeds and creates a file whose name contains the colon (observed on .NET 10). On Windows the OS interprets or rejects the colon (for example as an NTFS alternate data stream name), and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`. The same reasoning applies to other "invalid format" entries in System.IO reference pages.

**Real-world example** — a cross-platform contract test that asserts the behaviour you rely on instead of a legacy documentation line.

```csharp
var dir = Directory.CreateTempSubdirectory().FullName;
var path = Path.Combine(dir, "report:2026.txt");
var source = Path.Combine(dir, "a.txt");
File.WriteAllText(source, "x");
var ex = Record.Exception(() => File.Move(source, path));
if (OperatingSystem.IsWindows())
    Assert.True(ex is null or IOException or UnauthorizedAccessException);
else
    Assert.Null(ex); // observed on .NET 10 / Linux
Assert.False(ex is NotSupportedException);
```

Validate user-supplied file names yourself (for example with an allow-list of characters) when the rule matters to the business, because the runtime no longer does it consistently across platforms. Use a control case with a plain file name in the same directory.

**Official documentation**

- [File.Move](https://learn.microsoft.com/en-us/dotnet/api/system.io.file.move)
- [File path formats on Windows systems](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats)

**Keywords:** `File.Move, NotSupportedException, path validation, cross-platform, .NET Core breaking change`

**Follow-ups:**

- Why would a test that passes on a Windows build agent fail when the same suite runs in a Linux container?
- Where in your application would you validate file names supplied by users, and with what rule?

## case-fault-dn-io-002 --- SemaphoreSlim.Wait

**question_id:** `case-fault-dn-io-002`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SemaphoreSlim.Wait(timeout)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The semaphoreSlim instance has been disposed.

**Answer**

Expect `ObjectDisposedException` from `SemaphoreSlim.Wait`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SemaphoreSlim`.

```text
Operation   SemaphoreSlim.Wait(timeout)
Arrange     The semaphoreSlim instance has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SemaphoreSlim.Wait overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.semaphoreslim.wait)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SemaphoreSlim, Wait, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SemaphoreSlim.Wait?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-003 --- UnmanagedMemoryAccessor.ReadUInt16

**question_id:** `case-fault-dn-io-003`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UnmanagedMemoryAccessor.ReadUInt16(position)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The accessor has been disposed.

**Answer**

Expect `ObjectDisposedException` from `UnmanagedMemoryAccessor.ReadUInt16`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.UnmanagedMemoryAccessor`.

```text
Operation   UnmanagedMemoryAccessor.ReadUInt16(position)
Arrange     The accessor has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UnmanagedMemoryAccessor.ReadUInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.unmanagedmemoryaccessor.readuint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UnmanagedMemoryAccessor, ReadUInt16, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UnmanagedMemoryAccessor.ReadUInt16?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-004 --- BinaryReader.ReadChars

**question_id:** `case-fault-dn-io-004`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryReader.ReadChars(count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> count is negative.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryReader.ReadChars`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BinaryReader`.

```text
Operation   BinaryReader.ReadChars(count)
Arrange     count is negative.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryReader.ReadChars overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.binaryreader.readchars)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryReader, ReadChars, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryReader.ReadChars?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-005 --- Monitor.Exit

**question_id:** `case-fault-dn-io-005`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Monitor.Exit(obj)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current thread does not own the lock for the specified object.

**Answer**

Expect `SynchronizationLockException` from `Monitor.Exit`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Monitor`.

```text
Operation   Monitor.Exit(obj)
Arrange     The current thread does not own the lock for the specified object.
Observe     SynchronizationLockException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Monitor.Exit overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.monitor.exit)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Monitor, Exit, SynchronizationLockException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Monitor.Exit?
- Where would you handle SynchronizationLockException if this happened inside a worker?

## case-fault-dn-io-006 --- ReaderWriterLockSlim.TryEnterWriteLock

**question_id:** `case-fault-dn-io-006`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ReaderWriterLockSlim.TryEnterWriteLock(timeout)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The ReaderWriterLockSlim object has been disposed.

**Answer**

Expect `ObjectDisposedException` from `ReaderWriterLockSlim.TryEnterWriteLock`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ReaderWriterLockSlim`.

```text
Operation   ReaderWriterLockSlim.TryEnterWriteLock(timeout)
Arrange     The ReaderWriterLockSlim object has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ReaderWriterLockSlim.TryEnterWriteLock overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.readerwriterlockslim.tryenterwritelock)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ReaderWriterLockSlim, TryEnterWriteLock, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ReaderWriterLockSlim.TryEnterWriteLock?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-007 --- File.SetLastAccessTime

**question_id:** `case-fault-dn-io-007`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `File.SetLastAccessTime(path, lastAccessTime)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> lastAccessTime specifies a value outside the range of dates or times permitted for this operation.

**Answer**

Expect `ArgumentOutOfRangeException` from `File.SetLastAccessTime`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.File`.

```text
Operation   File.SetLastAccessTime(path, lastAccessTime)
Arrange     lastAccessTime specifies a value outside the range of dates or times permitted for this operation.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [File.SetLastAccessTime overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.file.setlastaccesstime)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `File, SetLastAccessTime, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in File.SetLastAccessTime?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-008 --- DirectoryInfo.MoveTo

**question_id:** `case-fault-dn-io-008`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DirectoryInfo.MoveTo(destDirName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The destination directory cannot be found.

**Answer**

Expect `DirectoryNotFoundException` from `DirectoryInfo.MoveTo`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.DirectoryInfo`.

```text
Operation   DirectoryInfo.MoveTo(destDirName)
Arrange     The destination directory cannot be found.
Observe     DirectoryNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DirectoryInfo.MoveTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.directoryinfo.moveto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DirectoryInfo, MoveTo, DirectoryNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DirectoryInfo.MoveTo?
- Where would you handle DirectoryNotFoundException if this happened inside a worker?

## case-fault-dn-io-009 --- Directory.GetFileSystemEntries

**question_id:** `case-fault-dn-io-009`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Directory.GetFileSystemEntries(path)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified path is invalid (for example, it is on an unmapped drive).

**Answer**

Expect `DirectoryNotFoundException` from `Directory.GetFileSystemEntries`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.GetFileSystemEntries(path)
Arrange     The specified path is invalid (for example, it is on an unmapped drive).
Observe     DirectoryNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Directory.GetFileSystemEntries overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.directory.getfilesystementries)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Directory, GetFileSystemEntries, DirectoryNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Directory.GetFileSystemEntries?
- Where would you handle DirectoryNotFoundException if this happened inside a worker?

## case-fault-dn-io-010 --- Socket.SendPacketsAsync

**question_id:** `case-fault-dn-io-010`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Socket.SendPacketsAsync(e)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A connectionless Socket is being used and the file being sent exceeds the maximum packet size of the underlying transport.

**Answer**

Expect `SocketException` from `Socket.SendPacketsAsync`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.SendPacketsAsync(e)
Arrange     A connectionless Socket is being used and the file being sent exceeds the maximum packet size of the underlying transport.
Observe     SocketException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Socket.SendPacketsAsync overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.sockets.socket.sendpacketsasync)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Socket, SendPacketsAsync, SocketException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Socket.SendPacketsAsync?
- Where would you handle SocketException if this happened inside a worker?

## case-fault-dn-io-011 --- ZipFileExtensions.ExtractToFileAsync

**question_id:** `case-fault-dn-io-011`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ZipFileExtensions.ExtractToFileAsync(source, destinationFileName, cancellationToken)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The ZipArchive that this entry belongs to has been disposed.

**Answer**

Expect `ObjectDisposedException` from `ZipFileExtensions.ExtractToFileAsync`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.ZipFileExtensions`.

```text
Operation   ZipFileExtensions.ExtractToFileAsync(source, destinationFileName, cancellationToken)
Arrange     The ZipArchive that this entry belongs to has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ZipFileExtensions.ExtractToFileAsync overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.compression.zipfileextensions.extracttofileasync)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ZipFileExtensions, ExtractToFileAsync, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ZipFileExtensions.ExtractToFileAsync?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-012 --- SpinLock.TryEnter

**question_id:** `case-fault-dn-io-012`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SpinLock.TryEnter(timeout, lockTaken)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Thread ownership tracking is enabled, and the current thread has already acquired this lock.

**Answer**

Expect `LockRecursionException` from `SpinLock.TryEnter`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SpinLock`.

```text
Operation   SpinLock.TryEnter(timeout, lockTaken)
Arrange     Thread ownership tracking is enabled, and the current thread has already acquired this lock.
Observe     LockRecursionException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SpinLock.TryEnter overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.spinlock.tryenter)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SpinLock, TryEnter, LockRecursionException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SpinLock.TryEnter?
- Where would you handle LockRecursionException if this happened inside a worker?

## case-fault-dn-io-013 --- Directory.Move

**question_id:** `case-fault-dn-io-013`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Directory.Move(sourceDirName, destDirName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The path specified by sourceDirName is invalid (for example, it is on an unmapped drive).

**Answer**

Expect `DirectoryNotFoundException` from `Directory.Move`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.Move(sourceDirName, destDirName)
Arrange     The path specified by sourceDirName is invalid (for example, it is on an unmapped drive).
Observe     DirectoryNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Directory.Move overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.directory.move)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Directory, Move, DirectoryNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Directory.Move?
- Where would you handle DirectoryNotFoundException if this happened inside a worker?

## case-fault-dn-io-014 --- FileInfo.CopyTo

**question_id:** `case-fault-dn-io-014`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `FileInfo.CopyTo(destFileName)` (parameter names shown). The API reference still lists `NotSupportedException` for the condition below. Predict what the test actually observes on .NET 10, explain why, and describe a control test.

> destFileName contains a colon (:) within the string but does not specify the volume.

**Answer**

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system. On Linux a colon is a legal file-name character, so the call succeeds and copies the file to a name containing the colon (observed on .NET 10). On Windows the OS interprets or rejects the colon (for example as an NTFS alternate data stream name), and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`. 

**Real-world example** — a cross-platform contract test that asserts the behaviour you rely on instead of a legacy documentation line.

```csharp
var dir = Directory.CreateTempSubdirectory().FullName;
var path = Path.Combine(dir, "report:2026.txt");
var source = Path.Combine(dir, "a.txt");
File.WriteAllText(source, "x");
var ex = Record.Exception(() => new FileInfo(source).CopyTo(path));
if (OperatingSystem.IsWindows())
    Assert.True(ex is null or IOException or UnauthorizedAccessException);
else
    Assert.Null(ex); // observed on .NET 10 / Linux
Assert.False(ex is NotSupportedException);
```

Validate user-supplied file names yourself (for example with an allow-list of characters) when the rule matters to the business, because the runtime no longer does it consistently across platforms. Use a control case with a plain file name in the same directory.

**Official documentation**

- [FileInfo.CopyTo](https://learn.microsoft.com/en-us/dotnet/api/system.io.fileinfo.copyto)
- [File path formats on Windows systems](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats)

**Keywords:** `FileInfo.CopyTo, NotSupportedException, path validation, cross-platform, .NET Core breaking change`

**Follow-ups:**

- Why would a test that passes on a Windows build agent fail when the same suite runs in a Linux container?
- Where in your application would you validate file names supplied by users, and with what rule?

## case-fault-dn-io-015 --- DeflateStream.Read

**question_id:** `case-fault-dn-io-015`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DeflateStream.Read(buffer, offset, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The stream is closed.

**Answer**

Expect `ObjectDisposedException` from `DeflateStream.Read`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.DeflateStream`.

```text
Operation   DeflateStream.Read(buffer, offset, count)
Arrange     The stream is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DeflateStream.Read overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.compression.deflatestream.read)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DeflateStream, Read, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DeflateStream.Read?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-016 --- HttpListenerPrefixCollection.Remove

**question_id:** `case-fault-dn-io-016`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HttpListenerPrefixCollection.Remove(uriPrefix)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The HttpListener associated with this collection is closed.

**Answer**

Expect `ObjectDisposedException` from `HttpListenerPrefixCollection.Remove`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.HttpListenerPrefixCollection`.

```text
Operation   HttpListenerPrefixCollection.Remove(uriPrefix)
Arrange     The HttpListener associated with this collection is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HttpListenerPrefixCollection.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.httplistenerprefixcollection.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HttpListenerPrefixCollection, Remove, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HttpListenerPrefixCollection.Remove?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-017 --- Socket.Listen

**question_id:** `case-fault-dn-io-017`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Socket.Listen(backlog)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The Socket has been closed.

**Answer**

Expect `ObjectDisposedException` from `Socket.Listen`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.Listen(backlog)
Arrange     The Socket has been closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Socket.Listen overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.sockets.socket.listen)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Socket, Listen, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Socket.Listen?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-018 --- TransportContext.GetChannelBinding

**question_id:** `case-fault-dn-io-018`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TransportContext.GetChannelBinding(kind)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> kind differs from the required Endpoint value for use with the TransportContext retrieved from the TransportContext property.

**Answer**

Expect `NotSupportedException` from `TransportContext.GetChannelBinding`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.TransportContext`.

```text
Operation   TransportContext.GetChannelBinding(kind)
Arrange     kind differs from the required Endpoint value for use with the TransportContext retrieved from the TransportContext property.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TransportContext.GetChannelBinding overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.transportcontext.getchannelbinding)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TransportContext, GetChannelBinding, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TransportContext.GetChannelBinding?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-io-019 --- BinaryReader.ReadExactly

**question_id:** `case-fault-dn-io-019`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryReader.ReadExactly(buffer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The end of the stream is reached before filling the buffer.

**Answer**

Expect `EndOfStreamException` from `BinaryReader.ReadExactly`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BinaryReader`.

```text
Operation   BinaryReader.ReadExactly(buffer)
Arrange     The end of the stream is reached before filling the buffer.
Observe     EndOfStreamException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryReader.ReadExactly overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.binaryreader.readexactly)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryReader, ReadExactly, EndOfStreamException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryReader.ReadExactly?
- Where would you handle EndOfStreamException if this happened inside a worker?

## case-fault-dn-io-020 --- NetworkStream.Write

**question_id:** `case-fault-dn-io-020`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `NetworkStream.Write(buffer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The NetworkStream is closed.

**Answer**

Expect `ObjectDisposedException` from `NetworkStream.Write`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.NetworkStream`.

```text
Operation   NetworkStream.Write(buffer)
Arrange     The NetworkStream is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [NetworkStream.Write overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.sockets.networkstream.write)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `NetworkStream, Write, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in NetworkStream.Write?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-021 --- TaskCompletionSource.SetException

**question_id:** `case-fault-dn-io-021`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TaskCompletionSource.SetException(exception)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The underlying Task is already in one of the three final states: RanToCompletion, Faulted, or Canceled.

**Answer**

Expect `InvalidOperationException` from `TaskCompletionSource.SetException`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskCompletionSource`.

```text
Operation   TaskCompletionSource.SetException(exception)
Arrange     The underlying Task is already in one of the three final states: RanToCompletion, Faulted, or Canceled.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TaskCompletionSource.SetException overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskcompletionsource.setexception)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TaskCompletionSource, SetException, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TaskCompletionSource.SetException?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-022 --- TaskScheduler.TryExecuteTask

**question_id:** `case-fault-dn-io-022`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TaskScheduler.TryExecuteTask(task)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The task is not associated with this scheduler.

**Answer**

Expect `InvalidOperationException` from `TaskScheduler.TryExecuteTask`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskScheduler`.

```text
Operation   TaskScheduler.TryExecuteTask(task)
Arrange     The task is not associated with this scheduler.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TaskScheduler.TryExecuteTask overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskscheduler.tryexecutetask)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TaskScheduler, TryExecuteTask, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TaskScheduler.TryExecuteTask?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-023 --- Dns.GetHostAddresses

**question_id:** `case-fault-dn-io-023`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Dns.GetHostAddresses(hostNameOrAddress)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> hostNameOrAddress is an invalid IP address.

**Answer**

Expect `ArgumentException` from `Dns.GetHostAddresses`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Dns`.

```text
Operation   Dns.GetHostAddresses(hostNameOrAddress)
Arrange     hostNameOrAddress is an invalid IP address.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Dns.GetHostAddresses overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.dns.gethostaddresses)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Dns, GetHostAddresses, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Dns.GetHostAddresses?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-024 --- WaitHandle.WaitAny

**question_id:** `case-fault-dn-io-024`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `WaitHandle.WaitAny(waitHandles)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The waitHandles array contains a transparent proxy for a WaitHandle in another application domain.

**Answer**

Expect `InvalidOperationException` from `WaitHandle.WaitAny`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.WaitHandle`.

```text
Operation   WaitHandle.WaitAny(waitHandles)
Arrange     The waitHandles array contains a transparent proxy for a WaitHandle in another application domain.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [WaitHandle.WaitAny overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.waithandle.waitany)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `WaitHandle, WaitAny, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in WaitHandle.WaitAny?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-025 --- CancellationToken.Register

**question_id:** `case-fault-dn-io-025`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CancellationToken.Register(callback, state)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The associated CancellationTokenSource has been disposed.

**Answer**

Expect `ObjectDisposedException` from `CancellationToken.Register`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.CancellationToken`.

```text
Operation   CancellationToken.Register(callback, state)
Arrange     The associated CancellationTokenSource has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CancellationToken.Register overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.cancellationtoken.register)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CancellationToken, Register, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CancellationToken.Register?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-026 --- ViaHeaderValue.Parse

**question_id:** `case-fault-dn-io-026`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ViaHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid via header value information.

**Answer**

Expect `FormatException` from `ViaHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.ViaHeaderValue`.

```text
Operation   ViaHeaderValue.Parse(input)
Arrange     input is not valid via header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ViaHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.viaheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ViaHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ViaHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-027 --- StringWriter.Write

**question_id:** `case-fault-dn-io-027`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringWriter.Write(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The writer is closed.

**Answer**

Expect `ObjectDisposedException` from `StringWriter.Write`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StringWriter`.

```text
Operation   StringWriter.Write(value)
Arrange     The writer is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringWriter.Write overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.stringwriter.write)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringWriter, Write, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringWriter.Write?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-028 --- ThreadPool.UnsafeQueueUserWorkItem

**question_id:** `case-fault-dn-io-028`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ThreadPool.UnsafeQueueUserWorkItem(callBack, state, preferLocal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The work item could not be queued.

**Answer**

Expect `NotSupportedException` from `ThreadPool.UnsafeQueueUserWorkItem`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ThreadPool`.

```text
Operation   ThreadPool.UnsafeQueueUserWorkItem(callBack, state, preferLocal)
Arrange     The work item could not be queued.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ThreadPool.UnsafeQueueUserWorkItem overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.threadpool.unsafequeueuserworkitem)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ThreadPool, UnsafeQueueUserWorkItem, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ThreadPool.UnsafeQueueUserWorkItem?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-io-029 --- Directory.GetFiles

**question_id:** `case-fault-dn-io-029`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Directory.GetFiles(path)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified path is not found or is invalid (for example, it is on an unmapped drive).

**Answer**

Expect `DirectoryNotFoundException` from `Directory.GetFiles`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.GetFiles(path)
Arrange     The specified path is not found or is invalid (for example, it is on an unmapped drive).
Observe     DirectoryNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Directory.GetFiles overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.directory.getfiles)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Directory, GetFiles, DirectoryNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Directory.GetFiles?
- Where would you handle DirectoryNotFoundException if this happened inside a worker?

## case-fault-dn-io-030 --- GZipStream.Seek

**question_id:** `case-fault-dn-io-030`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GZipStream.Seek(offset, origin)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This property is not supported on this stream.

**Answer**

Expect `NotSupportedException` from `GZipStream.Seek`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.GZipStream`.

```text
Operation   GZipStream.Seek(offset, origin)
Arrange     This property is not supported on this stream.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GZipStream.Seek overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.compression.gzipstream.seek)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GZipStream, Seek, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GZipStream.Seek?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-io-031 --- IPNetwork.Parse

**question_id:** `case-fault-dn-io-031`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IPNetwork.Parse(s)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> s is not a valid CIDR network string, or the address contains non-zero bits after the network prefix.

**Answer**

Expect `FormatException` from `IPNetwork.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.IPNetwork`.

```text
Operation   IPNetwork.Parse(s)
Arrange     s is not a valid CIDR network string, or the address contains non-zero bits after the network prefix.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IPNetwork.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipnetwork.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IPNetwork, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IPNetwork.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-032 --- ZipArchive.CreateAsync

**question_id:** `case-fault-dn-io-032`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ZipArchive.CreateAsync(stream, mode, leaveOpen, entryNameEncoding, cancellationToken)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A Unicode encoding other than UTF-8 was specified for entryNameEncoding.

**Answer**

Expect `ArgumentException` from `ZipArchive.CreateAsync`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.ZipArchive`.

```text
Operation   ZipArchive.CreateAsync(stream, mode, leaveOpen, entryNameEncoding, cancellationToken)
Arrange     A Unicode encoding other than UTF-8 was specified for entryNameEncoding.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ZipArchive.CreateAsync overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.compression.ziparchive.createasync)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ZipArchive, CreateAsync, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ZipArchive.CreateAsync?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-033 --- IPNetwork.Equals

**question_id:** `case-fault-dn-io-033`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IPNetwork.Equals(obj)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The IPNetwork instance is uninitialized.

**Answer**

Expect `InvalidOperationException` from `IPNetwork.Equals`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.IPNetwork`.

```text
Operation   IPNetwork.Equals(obj)
Arrange     The IPNetwork instance is uninitialized.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IPNetwork.Equals overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipnetwork.equals)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IPNetwork, Equals, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IPNetwork.Equals?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-034 --- TaskCompletionSource.TrySetException

**question_id:** `case-fault-dn-io-034`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TaskCompletionSource.TrySetException(exception)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The Task was disposed.

**Answer**

Expect `ObjectDisposedException` from `TaskCompletionSource.TrySetException`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskCompletionSource`.

```text
Operation   TaskCompletionSource.TrySetException(exception)
Arrange     The Task was disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TaskCompletionSource.TrySetException overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskcompletionsource-1.trysetexception)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TaskCompletionSource, TrySetException, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TaskCompletionSource.TrySetException?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-035 --- AuthenticationHeaderValue.Parse

**question_id:** `case-fault-dn-io-035`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `AuthenticationHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid authentication header value information.

**Answer**

Expect `FormatException` from `AuthenticationHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.AuthenticationHeaderValue`.

```text
Operation   AuthenticationHeaderValue.Parse(input)
Arrange     input is not valid authentication header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [AuthenticationHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.authenticationheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `AuthenticationHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in AuthenticationHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-036 --- Task.ContinueWith

**question_id:** `case-fault-dn-io-036`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Task.ContinueWith(continuationFunction, state, continuationOptions)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The continuationOptions argument specifies an invalid value for TaskContinuationOptions.

**Answer**

Expect `ArgumentOutOfRangeException` from `Task.ContinueWith`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.ContinueWith(continuationFunction, state, continuationOptions)
Arrange     The continuationOptions argument specifies an invalid value for TaskContinuationOptions.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Task.ContinueWith overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.continuewith)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Task, ContinueWith, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Task.ContinueWith?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-037 --- BufferedStream.Read

**question_id:** `case-fault-dn-io-037`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BufferedStream.Read(buffer, offset, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Methods were called after the stream was closed.

**Answer**

Expect `ObjectDisposedException` from `BufferedStream.Read`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BufferedStream`.

```text
Operation   BufferedStream.Read(buffer, offset, count)
Arrange     Methods were called after the stream was closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BufferedStream.Read overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.bufferedstream.read)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BufferedStream, Read, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BufferedStream.Read?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-038 --- Task.Start

**question_id:** `case-fault-dn-io-038`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Task.Start(scheduler)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The scheduler was unable to queue this task.

**Answer**

Expect `TaskSchedulerException` from `Task.Start`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.Start(scheduler)
Arrange     The scheduler was unable to queue this task.
Observe     TaskSchedulerException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Task.Start overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.start)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Task, Start, TaskSchedulerException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Task.Start?
- Where would you handle TaskSchedulerException if this happened inside a worker?

## case-fault-dn-io-039 --- Socket.Select

**question_id:** `case-fault-dn-io-039`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Socket.Select(checkRead, checkWrite, checkError, timeout)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> One or more sockets was disposed.

**Answer**

Expect `ObjectDisposedException` from `Socket.Select`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.Select(checkRead, checkWrite, checkError, timeout)
Arrange     One or more sockets was disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Socket.Select overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.sockets.socket.select)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Socket, Select, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Socket.Select?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-040 --- NameValueHeaderValue.Parse

**question_id:** `case-fault-dn-io-040`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `NameValueHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid name value header value information.

**Answer**

Expect `FormatException` from `NameValueHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.NameValueHeaderValue`.

```text
Operation   NameValueHeaderValue.Parse(input)
Arrange     input is not valid name value header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [NameValueHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.namevalueheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `NameValueHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in NameValueHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-041 --- Thread.SetApartmentState

**question_id:** `case-fault-dn-io-041`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Thread.SetApartmentState(state)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The apartment state has already been initialized.

**Answer**

Expect `InvalidOperationException` from `Thread.SetApartmentState`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Thread`.

```text
Operation   Thread.SetApartmentState(state)
Arrange     The apartment state has already been initialized.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Thread.SetApartmentState overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.thread.setapartmentstate)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Thread, SetApartmentState, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Thread.SetApartmentState?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-042 --- RetryConditionHeaderValue.Parse

**question_id:** `case-fault-dn-io-042`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `RetryConditionHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid retry condition header value information.

**Answer**

Expect `FormatException` from `RetryConditionHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.RetryConditionHeaderValue`.

```text
Operation   RetryConditionHeaderValue.Parse(input)
Arrange     input is not valid retry condition header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [RetryConditionHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.retryconditionheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `RetryConditionHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in RetryConditionHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-043 --- StreamReader.ReadBlock

**question_id:** `case-fault-dn-io-043`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StreamReader.ReadBlock(buffer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An I/O error occurred.

**Answer**

Expect `IOException` from `StreamReader.ReadBlock`. Capture the underlying I/O details and check whether any partial output exists. Retry only after identifying a transient cause and making repeated writes safe.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StreamReader`.

```text
Operation   StreamReader.ReadBlock(buffer)
Arrange     An I/O error occurred.
Observe     IOException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StreamReader.ReadBlock overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.streamreader.readblock)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StreamReader, ReadBlock, IOException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StreamReader.ReadBlock?
- Where would you handle IOException if this happened inside a worker?

## case-fault-dn-io-044 --- Directory.GetLastWriteTime

**question_id:** `case-fault-dn-io-044`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Directory.GetLastWriteTime(path)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified path, file name, or both exceed the system-defined maximum length.

**Answer**

Expect `PathTooLongException` from `Directory.GetLastWriteTime`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.GetLastWriteTime(path)
Arrange     The specified path, file name, or both exceed the system-defined maximum length.
Observe     PathTooLongException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Directory.GetLastWriteTime overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.directory.getlastwritetime)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Directory, GetLastWriteTime, PathTooLongException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Directory.GetLastWriteTime?
- Where would you handle PathTooLongException if this happened inside a worker?

## case-fault-dn-io-045 --- Monitor.Pulse

**question_id:** `case-fault-dn-io-045`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Monitor.Pulse(obj)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The calling thread does not own the lock for the specified object.

**Answer**

Expect `SynchronizationLockException` from `Monitor.Pulse`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Monitor`.

```text
Operation   Monitor.Pulse(obj)
Arrange     The calling thread does not own the lock for the specified object.
Observe     SynchronizationLockException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Monitor.Pulse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.monitor.pulse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Monitor, Pulse, SynchronizationLockException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Monitor.Pulse?
- Where would you handle SynchronizationLockException if this happened inside a worker?

## case-fault-dn-io-046 --- Stream.CopyToAsync

**question_id:** `case-fault-dn-io-046`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Stream.CopyToAsync(destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current stream does not support reading, or the destination stream does not support writing.

**Answer**

Expect `NotSupportedException` from `Stream.CopyToAsync`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Stream`.

```text
Operation   Stream.CopyToAsync(destination)
Arrange     The current stream does not support reading, or the destination stream does not support writing.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Stream.CopyToAsync overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.stream.copytoasync)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Stream, CopyToAsync, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Stream.CopyToAsync?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-io-047 --- LazyInitializer.EnsureInitialized

**question_id:** `case-fault-dn-io-047`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `LazyInitializer.EnsureInitialized(target)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Type T does not have a parameterless constructor.

**Answer**

Expect `MissingMemberException` from `LazyInitializer.EnsureInitialized`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.LazyInitializer`.

```text
Operation   LazyInitializer.EnsureInitialized(target)
Arrange     Type T does not have a parameterless constructor.
Observe     MissingMemberException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [LazyInitializer.EnsureInitialized overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.lazyinitializer.ensureinitialized)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `LazyInitializer, EnsureInitialized, MissingMemberException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in LazyInitializer.EnsureInitialized?
- Where would you handle MissingMemberException if this happened inside a worker?

## case-fault-dn-io-048 --- Task.WhenAll

**question_id:** `case-fault-dn-io-048`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Task.WhenAll(tasks)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The tasks array contained a null task.

**Answer**

Expect `ArgumentException` from `Task.WhenAll`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.WhenAll(tasks)
Arrange     The tasks array contained a null task.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Task.WhenAll overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenall)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Task, WhenAll, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Task.WhenAll?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-049 --- HttpHeaders.GetValues

**question_id:** `case-fault-dn-io-049`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HttpHeaders.GetValues(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The header cannot be found.

**Answer**

Expect `InvalidOperationException` from `HttpHeaders.GetValues`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.HttpHeaders`.

```text
Operation   HttpHeaders.GetValues(name)
Arrange     The header cannot be found.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HttpHeaders.GetValues overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.httpheaders.getvalues)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HttpHeaders, GetValues, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HttpHeaders.GetValues?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-050 --- SpinLock.Exit

**question_id:** `case-fault-dn-io-050`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SpinLock.Exit(useMemoryBarrier)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Thread ownership tracking is enabled, and the current thread is not the owner of this lock.

**Answer**

Expect `SynchronizationLockException` from `SpinLock.Exit`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SpinLock`.

```text
Operation   SpinLock.Exit(useMemoryBarrier)
Arrange     Thread ownership tracking is enabled, and the current thread is not the owner of this lock.
Observe     SynchronizationLockException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SpinLock.Exit overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.spinlock.exit)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SpinLock, Exit, SynchronizationLockException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SpinLock.Exit?
- Where would you handle SynchronizationLockException if this happened inside a worker?

## case-fault-dn-io-051 --- StreamReader.Read

**question_id:** `case-fault-dn-io-051`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StreamReader.Read(buffer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The number of characters read from the stream is larger than the buffer length.

**Answer**

Expect `IOException` from `StreamReader.Read`. Capture the underlying I/O details and check whether any partial output exists. Retry only after identifying a transient cause and making repeated writes safe.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StreamReader`.

```text
Operation   StreamReader.Read(buffer)
Arrange     The number of characters read from the stream is larger than the buffer length.
Observe     IOException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StreamReader.Read overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.streamreader.read)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StreamReader, Read, IOException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StreamReader.Read?
- Where would you handle IOException if this happened inside a worker?

## case-fault-dn-io-052 --- ProductInfoHeaderValue.Parse

**question_id:** `case-fault-dn-io-052`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ProductInfoHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid product info header value information.

**Answer**

Expect `FormatException` from `ProductInfoHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.ProductInfoHeaderValue`.

```text
Operation   ProductInfoHeaderValue.Parse(input)
Arrange     input is not valid product info header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ProductInfoHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.productinfoheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ProductInfoHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ProductInfoHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-053 --- RateLimiter.CreateChained

**question_id:** `case-fault-dn-io-053`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `RateLimiter.CreateChained(limiters)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> limiters is an empty array.

**Answer**

Expect `ArgumentException` from `RateLimiter.CreateChained`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.RateLimiting.RateLimiter`.

```text
Operation   RateLimiter.CreateChained(limiters)
Arrange     limiters is an empty array.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [RateLimiter.CreateChained overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.ratelimiting.ratelimiter.createchained)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `RateLimiter, CreateChained, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in RateLimiter.CreateChained?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-054 --- BinaryReader.FillBuffer

**question_id:** `case-fault-dn-io-054`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryReader.FillBuffer(numBytes)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Requested numBytes is larger than the internal buffer size.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryReader.FillBuffer`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BinaryReader`.

```text
Operation   BinaryReader.FillBuffer(numBytes)
Arrange     Requested numBytes is larger than the internal buffer size.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryReader.FillBuffer overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.binaryreader.fillbuffer)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryReader, FillBuffer, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryReader.FillBuffer?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-055 --- PipeWriter.GetSpan

**question_id:** `case-fault-dn-io-055`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `PipeWriter.GetSpan(sizeHint)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The requested buffer size is not available.

**Answer**

Expect `OutOfMemoryException` from `PipeWriter.GetSpan`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Pipelines.PipeWriter`.

```text
Operation   PipeWriter.GetSpan(sizeHint)
Arrange     The requested buffer size is not available.
Observe     OutOfMemoryException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [PipeWriter.GetSpan overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.pipelines.pipewriter.getspan)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `PipeWriter, GetSpan, OutOfMemoryException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in PipeWriter.GetSpan?
- Where would you handle OutOfMemoryException if this happened inside a worker?

## case-fault-dn-io-056 --- File.SetCreationTime

**question_id:** `case-fault-dn-io-056`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `File.SetCreationTime(path, creationTime)` (parameter names shown). The API reference still lists `NotSupportedException` for the condition below. Predict what the test actually observes on .NET 10, explain why, and describe a control test.

> path is in an invalid format.

**Answer**

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system. On Linux a colon is a legal file-name character, so the call succeeds when such a file exists, and throws `FileNotFoundException` when it does not (both observed on .NET 10). On Windows creating that file can already fail, and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`. Write the test so it fails for the right reason: create the file first, otherwise a `FileNotFoundException` can be mistaken for a format check.

**Real-world example** — a cross-platform contract test that asserts the behaviour you rely on instead of a legacy documentation line.

```csharp
var dir = Directory.CreateTempSubdirectory().FullName;
var path = Path.Combine(dir, "report:2026.txt");
var ex = Record.Exception(() =>
{
    File.WriteAllText(path, "x");
    File.SetCreationTime(path, DateTime.UtcNow);
});
if (OperatingSystem.IsWindows())
    Assert.True(ex is null or IOException or UnauthorizedAccessException);
else
    Assert.Null(ex); // observed on .NET 10 / Linux
Assert.False(ex is NotSupportedException);
```

Validate user-supplied file names yourself (for example with an allow-list of characters) when the rule matters to the business, because the runtime no longer does it consistently across platforms. Use a control case with a plain file name in the same directory.

**Official documentation**

- [File.SetCreationTime](https://learn.microsoft.com/en-us/dotnet/api/system.io.file.setcreationtime)
- [File path formats on Windows systems](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats)

**Keywords:** `File.SetCreationTime, NotSupportedException, path validation, cross-platform, .NET Core breaking change`

**Follow-ups:**

- Why would a test that passes on a Windows build agent fail when the same suite runs in a Linux container?
- Where in your application would you validate file names supplied by users, and with what rule?

## case-fault-dn-io-057 --- Dns.GetHostByName

**question_id:** `case-fault-dn-io-057`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Dns.GetHostByName(hostName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An error is encountered when resolving hostName.

**Answer**

Expect `SocketException` from `Dns.GetHostByName`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Dns`.

```text
Operation   Dns.GetHostByName(hostName)
Arrange     An error is encountered when resolving hostName.
Observe     SocketException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Dns.GetHostByName overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.dns.gethostbyname)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Dns, GetHostByName, SocketException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Dns.GetHostByName?
- Where would you handle SocketException if this happened inside a worker?

## case-fault-dn-io-058 --- DirectoryInfo.CreateSubdirectory

**question_id:** `case-fault-dn-io-058`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DirectoryInfo.CreateSubdirectory(path)` (parameter names shown). The API reference still lists `NotSupportedException` for the condition below. Predict what the test actually observes on .NET 10, explain why, and describe a control test.

> path contains a colon character (:) that is not part of a drive label ("C:\\").

**Answer**

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system. On Linux a colon is a legal file-name character, so the call succeeds and creates a directory whose name contains the colon (observed on .NET 10). On Windows the OS interprets or rejects the colon (for example as an NTFS alternate data stream name), and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`. 

**Real-world example** — a cross-platform contract test that asserts the behaviour you rely on instead of a legacy documentation line.

```csharp
var dir = Directory.CreateTempSubdirectory().FullName;
var path = Path.Combine(dir, "report:2026.txt");
var ex = Record.Exception(() => new DirectoryInfo(dir).CreateSubdirectory("report:2026"));
if (OperatingSystem.IsWindows())
    Assert.True(ex is null or IOException or UnauthorizedAccessException);
else
    Assert.Null(ex); // observed on .NET 10 / Linux
Assert.False(ex is NotSupportedException);
```

Validate user-supplied file names yourself (for example with an allow-list of characters) when the rule matters to the business, because the runtime no longer does it consistently across platforms. Use a control case with a plain file name in the same directory.

**Official documentation**

- [DirectoryInfo.CreateSubdirectory](https://learn.microsoft.com/en-us/dotnet/api/system.io.directoryinfo.createsubdirectory)
- [File path formats on Windows systems](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats)

**Keywords:** `DirectoryInfo.CreateSubdirectory, NotSupportedException, path validation, cross-platform, .NET Core breaking change`

**Follow-ups:**

- Why would a test that passes on a Windows build agent fail when the same suite runs in a Linux container?
- Where in your application would you validate file names supplied by users, and with what rule?

## case-fault-dn-io-059 --- File.GetUnixFileMode

**question_id:** `case-fault-dn-io-059`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `File.GetUnixFileMode(path)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The file cannot be found.

**Answer**

Expect `FileNotFoundException` from `File.GetUnixFileMode`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.File`.

```text
Operation   File.GetUnixFileMode(path)
Arrange     The file cannot be found.
Observe     FileNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [File.GetUnixFileMode overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.file.getunixfilemode)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `File, GetUnixFileMode, FileNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in File.GetUnixFileMode?
- Where would you handle FileNotFoundException if this happened inside a worker?

## case-fault-dn-io-060 --- Task.WaitAll

**question_id:** `case-fault-dn-io-060`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Task.WaitAll(tasks)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The tasks argument contains a null element.

**Answer**

Expect `ArgumentException` from `Task.WaitAll`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.WaitAll(tasks)
Arrange     The tasks argument contains a null element.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Task.WaitAll overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.waitall)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Task, WaitAll, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Task.WaitAll?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-061 --- TaskFactory.FromAsync

**question_id:** `case-fault-dn-io-061`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TaskFactory.FromAsync(asyncResult, endMethod, creationOptions)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> creationOptions specifies an invalid TaskCreationOptions value. For more information, see the Remarks for FromAsync

**Answer**

Expect `ArgumentOutOfRangeException` from `TaskFactory.FromAsync`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskFactory`.

```text
Operation   TaskFactory.FromAsync(asyncResult, endMethod, creationOptions)
Arrange     creationOptions specifies an invalid TaskCreationOptions value. For more information, see the Remarks for FromAsync
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TaskFactory.FromAsync overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskfactory.fromasync)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TaskFactory, FromAsync, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TaskFactory.FromAsync?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-062 --- Task.Run

**question_id:** `case-fault-dn-io-062`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Task.Run(function, cancellationToken)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The task has been canceled.

**Answer**

Expect `TaskCanceledException` from `Task.Run`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.Run(function, cancellationToken)
Arrange     The task has been canceled.
Observe     TaskCanceledException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Task.Run overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.run)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Task, Run, TaskCanceledException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Task.Run?
- Where would you handle TaskCanceledException if this happened inside a worker?

## case-fault-dn-io-063 --- Thread.Start

**question_id:** `case-fault-dn-io-063`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Thread.Start(parameter)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This thread was created using a ThreadStart delegate instead of a ParameterizedThreadStart delegate.

**Answer**

Expect `InvalidOperationException` from `Thread.Start`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Thread`.

```text
Operation   Thread.Start(parameter)
Arrange     This thread was created using a ThreadStart delegate instead of a ParameterizedThreadStart delegate.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Thread.Start overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.thread.start)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Thread, Start, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Thread.Start?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-064 --- SemaphoreSlim.Release

**question_id:** `case-fault-dn-io-064`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SemaphoreSlim.Release(releaseCount)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The SemaphoreSlim has already reached its maximum size.

**Answer**

Expect `SemaphoreFullException` from `SemaphoreSlim.Release`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SemaphoreSlim`.

```text
Operation   SemaphoreSlim.Release(releaseCount)
Arrange     The SemaphoreSlim has already reached its maximum size.
Observe     SemaphoreFullException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SemaphoreSlim.Release overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.semaphoreslim.release)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SemaphoreSlim, Release, SemaphoreFullException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SemaphoreSlim.Release?
- Where would you handle SemaphoreFullException if this happened inside a worker?

## case-fault-dn-io-065 --- TaskFactory.ContinueWhenAll

**question_id:** `case-fault-dn-io-065`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TaskFactory.ContinueWhenAll(tasks, continuationFunction)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The tasks array is empty or contains a null value.

**Answer**

Expect `ArgumentException` from `TaskFactory.ContinueWhenAll`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskFactory`.

```text
Operation   TaskFactory.ContinueWhenAll(tasks, continuationFunction)
Arrange     The tasks array is empty or contains a null value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TaskFactory.ContinueWhenAll overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskfactory.continuewhenall)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TaskFactory, ContinueWhenAll, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TaskFactory.ContinueWhenAll?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-066 --- MemoryMappedFile.OpenExisting

**question_id:** `case-fault-dn-io-066`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryMappedFile.OpenExisting(mapName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The file specified for mapName does not exist.

**Answer**

Expect `FileNotFoundException` from `MemoryMappedFile.OpenExisting`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.MemoryMappedFiles.MemoryMappedFile`.

```text
Operation   MemoryMappedFile.OpenExisting(mapName)
Arrange     The file specified for mapName does not exist.
Observe     FileNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MemoryMappedFile.OpenExisting overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorymappedfiles.memorymappedfile.openexisting)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryMappedFile, OpenExisting, FileNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryMappedFile.OpenExisting?
- Where would you handle FileNotFoundException if this happened inside a worker?

## case-fault-dn-io-067 --- ReaderWriterLock.DowngradeFromWriterLock

**question_id:** `case-fault-dn-io-067`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ReaderWriterLock.DowngradeFromWriterLock(lockCookie)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The thread does not have the writer lock.

**Answer**

Expect `ApplicationException` from `ReaderWriterLock.DowngradeFromWriterLock`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ReaderWriterLock`.

```text
Operation   ReaderWriterLock.DowngradeFromWriterLock(lockCookie)
Arrange     The thread does not have the writer lock.
Observe     ApplicationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ReaderWriterLock.DowngradeFromWriterLock overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.readerwriterlock.downgradefromwriterlock)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ReaderWriterLock, DowngradeFromWriterLock, ApplicationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ReaderWriterLock.DowngradeFromWriterLock?
- Where would you handle ApplicationException if this happened inside a worker?

## case-fault-dn-io-068 --- TaskFactory.StartNew

**question_id:** `case-fault-dn-io-068`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TaskFactory.StartNew(function, state, creationOptions)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The creationOptions parameter specifies an invalid value.

**Answer**

Expect `ArgumentOutOfRangeException` from `TaskFactory.StartNew`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskFactory`.

```text
Operation   TaskFactory.StartNew(function, state, creationOptions)
Arrange     The creationOptions parameter specifies an invalid value.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TaskFactory.StartNew overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskfactory-1.startnew)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TaskFactory, StartNew, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TaskFactory.StartNew?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-069 --- ThreadPool.RegisterWaitForSingleObject

**question_id:** `case-fault-dn-io-069`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ThreadPool.RegisterWaitForSingleObject(waitObject, callBack, state, millisecondsTimeOutInterval, executeOnlyOnce)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The millisecondsTimeOutInterval parameter is less than -1.

**Answer**

Expect `ArgumentOutOfRangeException` from `ThreadPool.RegisterWaitForSingleObject`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ThreadPool`.

```text
Operation   ThreadPool.RegisterWaitForSingleObject(waitObject, callBack, state, millisecondsTimeOutInterval, executeOnlyOnce)
Arrange     The millisecondsTimeOutInterval parameter is less than -1.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ThreadPool.RegisterWaitForSingleObject overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.threadpool.registerwaitforsingleobject)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ThreadPool, RegisterWaitForSingleObject, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ThreadPool.RegisterWaitForSingleObject?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-070 --- Socket.Disconnect

**question_id:** `case-fault-dn-io-070`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Socket.Disconnect(reuseSocket)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An error occurred when attempting to access the socket.

**Answer**

Expect `SocketException` from `Socket.Disconnect`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.Disconnect(reuseSocket)
Arrange     An error occurred when attempting to access the socket.
Observe     SocketException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Socket.Disconnect overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.sockets.socket.disconnect)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Socket, Disconnect, SocketException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Socket.Disconnect?
- Where would you handle SocketException if this happened inside a worker?

## case-fault-dn-io-071 --- MemoryStream.WriteTo

**question_id:** `case-fault-dn-io-071`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryStream.WriteTo(stream)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current or target stream is closed.

**Answer**

Expect `ObjectDisposedException` from `MemoryStream.WriteTo`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.MemoryStream`.

```text
Operation   MemoryStream.WriteTo(stream)
Arrange     The current or target stream is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MemoryStream.WriteTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream.writeto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryStream, WriteTo, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryStream.WriteTo?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-072 --- MemoryStream.WriteByte

**question_id:** `case-fault-dn-io-072`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryStream.WriteByte(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current stream is closed.

**Answer**

Expect `ObjectDisposedException` from `MemoryStream.WriteByte`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.MemoryStream`.

```text
Operation   MemoryStream.WriteByte(value)
Arrange     The current stream is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MemoryStream.WriteByte overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream.writebyte)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryStream, WriteByte, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryStream.WriteByte?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-073 --- ManualResetEventSlim.Wait

**question_id:** `case-fault-dn-io-073`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ManualResetEventSlim.Wait(timeout)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The object has already been disposed.

**Answer**

Expect `ObjectDisposedException` from `ManualResetEventSlim.Wait`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ManualResetEventSlim`.

```text
Operation   ManualResetEventSlim.Wait(timeout)
Arrange     The object has already been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ManualResetEventSlim.Wait overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.manualreseteventslim.wait)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ManualResetEventSlim, Wait, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ManualResetEventSlim.Wait?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-074 --- UdpClient.JoinMulticastGroup

**question_id:** `case-fault-dn-io-074`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UdpClient.JoinMulticastGroup(multicastAddr)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The IP address is not compatible with the AddressFamily value that defines the addressing scheme of the socket.

**Answer**

Expect `ArgumentException` from `UdpClient.JoinMulticastGroup`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.UdpClient`.

```text
Operation   UdpClient.JoinMulticastGroup(multicastAddr)
Arrange     The IP address is not compatible with the AddressFamily value that defines the addressing scheme of the socket.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UdpClient.JoinMulticastGroup overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.sockets.udpclient.joinmulticastgroup)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UdpClient, JoinMulticastGroup, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UdpClient.JoinMulticastGroup?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-075 --- StringReader.Read

**question_id:** `case-fault-dn-io-075`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringReader.Read(buffer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current string reader instance is closed.

**Answer**

Expect `ObjectDisposedException` from `StringReader.Read`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StringReader`.

```text
Operation   StringReader.Read(buffer)
Arrange     The current string reader instance is closed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringReader.Read overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.stringreader.read)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringReader, Read, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringReader.Read?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-076 --- Task.WhenAny

**question_id:** `case-fault-dn-io-076`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Task.WhenAny(tasks)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The tasks array contained a null task, or was empty.

**Answer**

Expect `ArgumentException` from `Task.WhenAny`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.WhenAny(tasks)
Arrange     The tasks array contained a null task, or was empty.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Task.WhenAny overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenany)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Task, WhenAny, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Task.WhenAny?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-io-077 --- SpinWait.SpinOnce

**question_id:** `case-fault-dn-io-077`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SpinWait.SpinOnce(sleep1Threshold)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> sleep1Threshold is less than -1.

**Answer**

Expect `ArgumentOutOfRangeException` from `SpinWait.SpinOnce`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SpinWait`.

```text
Operation   SpinWait.SpinOnce(sleep1Threshold)
Arrange     sleep1Threshold is less than -1.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SpinWait.SpinOnce overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.spinwait.spinonce)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SpinWait, SpinOnce, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SpinWait.SpinOnce?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-io-078 --- TransferCodingWithQualityHeaderValue.Parse

**question_id:** `case-fault-dn-io-078`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TransferCodingWithQualityHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid transfer-coding with quality header value information.

**Answer**

Expect `FormatException` from `TransferCodingWithQualityHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.TransferCodingWithQualityHeaderValue`.

```text
Operation   TransferCodingWithQualityHeaderValue.Parse(input)
Arrange     input is not valid transfer-coding with quality header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TransferCodingWithQualityHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.transfercodingwithqualityheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TransferCodingWithQualityHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TransferCodingWithQualityHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-079 --- RangeConditionHeaderValue.Parse

**question_id:** `case-fault-dn-io-079`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `RangeConditionHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid range Condition header value information.

**Answer**

Expect `FormatException` from `RangeConditionHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.RangeConditionHeaderValue`.

```text
Operation   RangeConditionHeaderValue.Parse(input)
Arrange     input is not valid range Condition header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [RangeConditionHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.rangeconditionheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `RangeConditionHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in RangeConditionHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-080 --- CacheControlHeaderValue.Parse

**question_id:** `case-fault-dn-io-080`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CacheControlHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid cache-control header value information.

**Answer**

Expect `FormatException` from `CacheControlHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.CacheControlHeaderValue`.

```text
Operation   CacheControlHeaderValue.Parse(input)
Arrange     input is not valid cache-control header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CacheControlHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.cachecontrolheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CacheControlHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CacheControlHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-081 --- EntityTagHeaderValue.Parse

**question_id:** `case-fault-dn-io-081`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `EntityTagHeaderValue.Parse(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not valid entity tag header value information.

**Answer**

Expect `FormatException` from `EntityTagHeaderValue.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.EntityTagHeaderValue`.

```text
Operation   EntityTagHeaderValue.Parse(input)
Arrange     input is not valid entity tag header value information.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [EntityTagHeaderValue.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.headers.entitytagheadervalue.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `EntityTagHeaderValue, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in EntityTagHeaderValue.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-io-082 --- CancellationTokenSource.CancelAfter

**question_id:** `case-fault-dn-io-082`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CancellationTokenSource.CancelAfter(delay)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The exception thrown when this CancellationTokenSource has been disposed.

**Answer**

Expect `ObjectDisposedException` from `CancellationTokenSource.CancelAfter`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.CancellationTokenSource`.

```text
Operation   CancellationTokenSource.CancelAfter(delay)
Arrange     The exception thrown when this CancellationTokenSource has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CancellationTokenSource.CancelAfter overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.cancellationtokensource.cancelafter)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CancellationTokenSource, CancelAfter, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CancellationTokenSource.CancelAfter?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-io-083 --- Barrier.AddParticipants

**question_id:** `case-fault-dn-io-083`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Barrier.AddParticipants(participantCount)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The method was invoked from within a post-phase action.

**Answer**

Expect `InvalidOperationException` from `Barrier.AddParticipants`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Barrier`.

```text
Operation   Barrier.AddParticipants(participantCount)
Arrange     The method was invoked from within a post-phase action.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Barrier.AddParticipants overloads](https://learn.microsoft.com/en-us/dotnet/api/system.threading.barrier.addparticipants)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Barrier, AddParticipants, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Barrier.AddParticipants?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-io-084 --- IPAddressInformationCollection.CopyTo

**question_id:** `case-fault-dn-io-084`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IPAddressInformationCollection.CopyTo(array, offset)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The elements in this IPAddressInformation cannot be cast automatically to the type of the destination array.

**Answer**

Expect `InvalidCastException` from `IPAddressInformationCollection.CopyTo`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.NetworkInformation.IPAddressInformationCollection`.

```text
Operation   IPAddressInformationCollection.CopyTo(array, offset)
Arrange     The elements in this IPAddressInformation cannot be cast automatically to the type of the destination array.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IPAddressInformationCollection.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.net.networkinformation.ipaddressinformationcollection.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IPAddressInformationCollection, CopyTo, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IPAddressInformationCollection.CopyTo?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-dn-io-085 --- ZipFile.ExtractToDirectory

**question_id:** `case-fault-dn-io-085`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ZipFile.ExtractToDirectory(sourceArchiveFileName, destinationDirectoryName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> sourceArchiveFileName was not found.

**Answer**

Expect `FileNotFoundException` from `ZipFile.ExtractToDirectory`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.ZipFile`.

```text
Operation   ZipFile.ExtractToDirectory(sourceArchiveFileName, destinationDirectoryName)
Arrange     sourceArchiveFileName was not found.
Observe     FileNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ZipFile.ExtractToDirectory overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.compression.zipfile.extracttodirectory)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ZipFile, ExtractToDirectory, FileNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ZipFile.ExtractToDirectory?
- Where would you handle FileNotFoundException if this happened inside a worker?

# TOPIC --- Conversions and numeric limits - failure analysis
**topic_id:** `case-fault-csharp`
**priority:** `Strong`

## case-fault-csharp-001 --- INumberBase.CreateTruncating

**question_id:** `case-fault-csharp-001`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `INumberBase.CreateTruncating(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> TOther is not supported.

**Answer**

Expect `NotSupportedException` from `INumberBase.CreateTruncating`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.CreateTruncating(value)
Arrange     TOther is not supported.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [INumberBase.CreateTruncating overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.inumberbase-1.createtruncating)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `INumberBase, CreateTruncating, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in INumberBase.CreateTruncating?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-002 --- ResourceSet.GetObject

**question_id:** `case-fault-csharp-002`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ResourceSet.GetObject(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The object has been closed or disposed.

**Answer**

Expect `ObjectDisposedException` from `ResourceSet.GetObject`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceSet`.

```text
Operation   ResourceSet.GetObject(name)
Arrange     The object has been closed or disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ResourceSet.GetObject overloads](https://learn.microsoft.com/en-us/dotnet/api/system.resources.resourceset.getobject)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ResourceSet, GetObject, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ResourceSet.GetObject?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-csharp-003 --- Vector.AsVectorUInt16

**question_id:** `case-fault-csharp-003`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Vector.AsVectorUInt16(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of value (T) is not supported.

**Answer**

Expect `NotSupportedException` from `Vector.AsVectorUInt16`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.AsVectorUInt16(value)
Arrange     The type of value (T) is not supported.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Vector.AsVectorUInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.vector.asvectoruint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Vector, AsVectorUInt16, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Vector.AsVectorUInt16?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-004 --- Math.Abs

**question_id:** `case-fault-csharp-004`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Math.Abs(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value equals MinValue.

**Answer**

Expect `OverflowException` from `Math.Abs`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Math`.

```text
Operation   Math.Abs(value)
Arrange     value equals MinValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Math.Abs overloads](https://learn.microsoft.com/en-us/dotnet/api/system.math.abs)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Math, Abs, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Math.Abs?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-005 --- PreserializedResourceWriter.AddActivatorResource

**question_id:** `case-fault-csharp-005`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `PreserializedResourceWriter.AddActivatorResource(name, value, typeName, closeAfterWrite)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The object's type is Stream, but it is unseekable.

**Answer**

Expect `ArgumentException` from `PreserializedResourceWriter.AddActivatorResource`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.Extensions.PreserializedResourceWriter`.

```text
Operation   PreserializedResourceWriter.AddActivatorResource(name, value, typeName, closeAfterWrite)
Arrange     The object's type is Stream, but it is unseekable.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [PreserializedResourceWriter.AddActivatorResource overloads](https://learn.microsoft.com/en-us/dotnet/api/system.resources.extensions.preserializedresourcewriter.addactivatorresource)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `PreserializedResourceWriter, AddActivatorResource, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in PreserializedResourceWriter.AddActivatorResource?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-006 --- CultureInfoConverter.ConvertFrom

**question_id:** `case-fault-csharp-006`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CultureInfoConverter.ConvertFrom(context, culture, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The conversion cannot be performed.

**Answer**

Expect `NotSupportedException` from `CultureInfoConverter.ConvertFrom`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.CultureInfoConverter`.

```text
Operation   CultureInfoConverter.ConvertFrom(context, culture, value)
Arrange     The conversion cannot be performed.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CultureInfoConverter.ConvertFrom overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.cultureinfoconverter.convertfrom)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CultureInfoConverter, ConvertFrom, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CultureInfoConverter.ConvertFrom?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-007 --- BigInteger.ModPow

**question_id:** `case-fault-csharp-007`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.ModPow(value, exponent, modulus)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> exponent is negative.

**Answer**

Expect `ArgumentOutOfRangeException` from `BigInteger.ModPow`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.ModPow(value, exponent, modulus)
Arrange     exponent is negative.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.ModPow overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.modpow)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, ModPow, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.ModPow?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-008 --- ResourceWriter.AddResourceData

**question_id:** `case-fault-csharp-008`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ResourceWriter.AddResourceData(name, typeName, serializedData)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current ResourceWriter object is not initialized. The probable cause is that the ResourceWriter object is closed.

**Answer**

Expect `InvalidOperationException` from `ResourceWriter.AddResourceData`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceWriter`.

```text
Operation   ResourceWriter.AddResourceData(name, typeName, serializedData)
Arrange     The current ResourceWriter object is not initialized. The probable cause is that the ResourceWriter object is closed.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ResourceWriter.AddResourceData overloads](https://learn.microsoft.com/en-us/dotnet/api/system.resources.resourcewriter.addresourcedata)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ResourceWriter, AddResourceData, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ResourceWriter.AddResourceData?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-009 --- Random.NextInt64

**question_id:** `case-fault-csharp-009`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Random.NextInt64(maxValue)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> maxValue is less than 0.

**Answer**

Expect `ArgumentOutOfRangeException` from `Random.NextInt64`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Random`.

```text
Operation   Random.NextInt64(maxValue)
Arrange     maxValue is less than 0.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Random.NextInt64 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.random.nextint64)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Random, NextInt64, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Random.NextInt64?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-010 --- Convert.ToUInt16

**question_id:** `case-fault-csharp-010`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Convert.ToUInt16(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is greater than MaxValue.

**Answer**

Expect `OverflowException` from `Convert.ToUInt16`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ToUInt16(value)
Arrange     value is greater than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Convert.ToUInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.convert.touint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Convert, ToUInt16, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Convert.ToUInt16?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-011 --- Double.CompareTo

**question_id:** `case-fault-csharp-011`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Double.CompareTo(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is not a Double.

**Answer**

Expect `ArgumentException` from `Double.CompareTo`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Double`.

```text
Operation   Double.CompareTo(value)
Arrange     value is not a Double.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Double.CompareTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.double.compareto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Double, CompareTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Double.CompareTo?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-012 --- PropertyDescriptorCollection.RemoveAt

**question_id:** `case-fault-csharp-012`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `PropertyDescriptorCollection.RemoveAt(index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection is read-only.

**Answer**

Expect `NotSupportedException` from `PropertyDescriptorCollection.RemoveAt`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.PropertyDescriptorCollection`.

```text
Operation   PropertyDescriptorCollection.RemoveAt(index)
Arrange     The collection is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [PropertyDescriptorCollection.RemoveAt overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.propertydescriptorcollection.removeat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `PropertyDescriptorCollection, RemoveAt, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in PropertyDescriptorCollection.RemoveAt?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-013 --- BitConverter.ToString

**question_id:** `case-fault-csharp-013`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToString(value, startIndex)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> startIndex is less than zero or greater than the length of value minus 1.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToString`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToString(value, startIndex)
Arrange     startIndex is less than zero or greater than the length of value minus 1.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToString overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.tostring)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToString, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToString?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-014 --- Vector.StoreAlignedNonTemporal

**question_id:** `case-fault-csharp-014`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Vector.StoreAlignedNonTemporal(source, destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of source (T) is not supported.

**Answer**

Expect `NotSupportedException` from `Vector.StoreAlignedNonTemporal`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.StoreAlignedNonTemporal(source, destination)
Arrange     The type of source (T) is not supported.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Vector.StoreAlignedNonTemporal overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.vector.storealignednontemporal)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Vector, StoreAlignedNonTemporal, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Vector.StoreAlignedNonTemporal?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-015 --- BigInteger.ToByteArray

**question_id:** `case-fault-csharp-015`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.ToByteArray(isUnsigned, isBigEndian)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> If isUnsigned is true and Sign is negative.

**Answer**

Expect `OverflowException` from `BigInteger.ToByteArray`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.ToByteArray(isUnsigned, isBigEndian)
Arrange     If isUnsigned is true and Sign is negative.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.ToByteArray overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.tobytearray)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, ToByteArray, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.ToByteArray?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-016 --- Int32.ToString

**question_id:** `case-fault-csharp-016`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Int32.ToString(format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> format is invalid or not supported.

**Answer**

Expect `FormatException` from `Int32.ToString`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Int32`.

```text
Operation   Int32.ToString(format)
Arrange     format is invalid or not supported.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Int32.ToString overloads](https://learn.microsoft.com/en-us/dotnet/api/system.int32.tostring)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Int32, ToString, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Int32.ToString?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-csharp-017 --- RangeAttribute.IsValid

**question_id:** `case-fault-csharp-017`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `RangeAttribute.IsValid(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current attribute is ill-formed.

**Answer**

Expect `InvalidOperationException` from `RangeAttribute.IsValid`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.RangeAttribute`.

```text
Operation   RangeAttribute.IsValid(value)
Arrange     The current attribute is ill-formed.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [RangeAttribute.IsValid overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.dataannotations.rangeattribute.isvalid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `RangeAttribute, IsValid, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in RangeAttribute.IsValid?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-018 --- TypeDescriptor.GetProperties

**question_id:** `case-fault-csharp-018`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TypeDescriptor.GetProperties(component)` (parameter names shown). The API reference lists `NotSupportedException` for the condition below. Can the test reproduce it on .NET 10? Explain, and say which failure the test should cover instead.

> component is a cross-process remoted object.

**Answer**

No. The condition needs .NET Remoting (`MarshalByRefObject` proxies across application domains or processes), which does not exist in .NET Core or .NET 5+, so there is no way to create a cross-process remoted object to pass in. The documentation line is inherited from .NET Framework. A useful .NET 10 test covers what can happen: `GetProperties(null)` returns an empty collection rather than throwing, and properties added through a custom `TypeDescriptionProvider` appear only after the provider is registered. Both behaviours affect property grids, data binding and model binders that use `TypeDescriptor`.

**Real-world example** — a reporting component that lists editable properties for an admin form.

```csharp
var props = TypeDescriptor.GetProperties(new Order { Id = 7, Total = 12.5m });
Assert.Contains(props.Cast<PropertyDescriptor>(), p => p.Name == "Total");
Assert.Empty(TypeDescriptor.GetProperties((object?)null!));

record Order { public int Id { get; init; } public decimal Total { get; init; } }
```

For cross-process calls in modern .NET use gRPC, HTTP APIs or named pipes, and describe the payload with a contract instead of a live proxy object.

**Official documentation**

- [TypeDescriptor.GetProperties](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.typedescriptor.getproperties)
- [.NET Framework technologies unavailable on .NET](https://learn.microsoft.com/en-us/dotnet/core/porting/net-framework-tech-unavailable)

**Keywords:** `TypeDescriptor, .NET Remoting, NotSupportedException, porting, PropertyDescriptor`

**Follow-ups:**

- What would you replace .NET Remoting with when porting a .NET Framework service?
- Where does ASP.NET Core still use `TypeDescriptor`, and why does that matter for trimming?

## case-fault-csharp-019 --- INumberBase.Parse

**question_id:** `case-fault-csharp-019`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `INumberBase.Parse(s, style, provider)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> s is not representable by TSelf.

**Answer**

Expect `OverflowException` from `INumberBase.Parse`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.Parse(s, style, provider)
Arrange     s is not representable by TSelf.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [INumberBase.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.inumberbase-1.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `INumberBase, Parse, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in INumberBase.Parse?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-020 --- Decimal.ToSByte

**question_id:** `case-fault-csharp-020`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Decimal.ToSByte(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is less than MinValue or greater than MaxValue.

**Answer**

Expect `OverflowException` from `Decimal.ToSByte`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Decimal`.

```text
Operation   Decimal.ToSByte(value)
Arrange     value is less than MinValue or greater than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Decimal.ToSByte overloads](https://learn.microsoft.com/en-us/dotnet/api/system.decimal.tosbyte)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Decimal, ToSByte, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Decimal.ToSByte?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-021 --- BigInteger.DivRem

**question_id:** `case-fault-csharp-021`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.DivRem(dividend, divisor, remainder)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> divisor is 0 (zero).

**Answer**

Expect `DivideByZeroException` from `BigInteger.DivRem`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.DivRem(dividend, divisor, remainder)
Arrange     divisor is 0 (zero).
Observe     DivideByZeroException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.DivRem overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.divrem)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, DivRem, DivideByZeroException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.DivRem?
- Where would you handle DivideByZeroException if this happened inside a worker?

## case-fault-csharp-022 --- BitConverter.ToInt64

**question_id:** `case-fault-csharp-022`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToInt64(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of value is less than 8.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToInt64`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToInt64(value)
Arrange     The length of value is less than 8.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToInt64 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.toint64)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToInt64, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToInt64?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-023 --- TypeConverter.ConvertFromString

**question_id:** `case-fault-csharp-023`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TypeConverter.ConvertFromString(text)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The string cannot be converted into the appropriate object.

**Answer**

Expect `NotSupportedException` from `TypeConverter.ConvertFromString`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.TypeConverter`.

```text
Operation   TypeConverter.ConvertFromString(text)
Arrange     The string cannot be converted into the appropriate object.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TypeConverter.ConvertFromString overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.typeconverter.convertfromstring)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TypeConverter, ConvertFromString, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TypeConverter.ConvertFromString?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-024 --- Vector.WithElement

**question_id:** `case-fault-csharp-024`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Vector.WithElement(vector, index, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of vector (T) is not supported.

**Answer**

Expect `NotSupportedException` from `Vector.WithElement`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.WithElement(vector, index, value)
Arrange     The type of vector (T) is not supported.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Vector.WithElement overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.vector.withelement)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Vector, WithElement, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Vector.WithElement?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-025 --- Validator.TryValidateProperty

**question_id:** `case-fault-csharp-025`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Validator.TryValidateProperty(value, validationContext, validationResults)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The MemberName property of validationContext is not a valid property.

**Answer**

Expect `ArgumentException` from `Validator.TryValidateProperty`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.Validator`.

```text
Operation   Validator.TryValidateProperty(value, validationContext, validationResults)
Arrange     The MemberName property of validationContext is not a valid property.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Validator.TryValidateProperty overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.dataannotations.validator.tryvalidateproperty)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Validator, TryValidateProperty, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Validator.TryValidateProperty?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-026 --- BitConverter.ToInt128

**question_id:** `case-fault-csharp-026`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToInt128(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of value is less than 16.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToInt128`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToInt128(value)
Arrange     The length of value is less than 16.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToInt128 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.toint128)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToInt128, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToInt128?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-027 --- Matrix3x2.WithRow

**question_id:** `case-fault-csharp-027`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Matrix3x2.WithRow(index, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index was less than zero or greater than or equal to the number of rows (3).

**Answer**

Expect `ArgumentOutOfRangeException` from `Matrix3x2.WithRow`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Matrix3x2`.

```text
Operation   Matrix3x2.WithRow(index, value)
Arrange     index was less than zero or greater than or equal to the number of rows (3).
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Matrix3x2.WithRow overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.matrix3x2.withrow)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Matrix3x2, WithRow, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Matrix3x2.WithRow?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-028 --- StringConverter.ConvertFrom

**question_id:** `case-fault-csharp-028`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringConverter.ConvertFrom(context, culture, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The conversion could not be performed.

**Answer**

Expect `NotSupportedException` from `StringConverter.ConvertFrom`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.StringConverter`.

```text
Operation   StringConverter.ConvertFrom(context, culture, value)
Arrange     The conversion could not be performed.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringConverter.ConvertFrom overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.stringconverter.convertfrom)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringConverter, ConvertFrom, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringConverter.ConvertFrom?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-csharp-029 --- ResourceManager.GetResourceSet

**question_id:** `case-fault-csharp-029`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ResourceManager.GetResourceSet(culture, createIfNotExists, tryParents)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> tryParents is true, no usable set of resources has been found, and there are no default culture resources.

**Answer**

Expect `MissingManifestResourceException` from `ResourceManager.GetResourceSet`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceManager`.

```text
Operation   ResourceManager.GetResourceSet(culture, createIfNotExists, tryParents)
Arrange     tryParents is true, no usable set of resources has been found, and there are no default culture resources.
Observe     MissingManifestResourceException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ResourceManager.GetResourceSet overloads](https://learn.microsoft.com/en-us/dotnet/api/system.resources.resourcemanager.getresourceset)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ResourceManager, GetResourceSet, MissingManifestResourceException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ResourceManager.GetResourceSet?
- Where would you handle MissingManifestResourceException if this happened inside a worker?

## case-fault-csharp-030 --- Uri.MakeRelativeUri

**question_id:** `case-fault-csharp-030`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Uri.MakeRelativeUri(uri)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This instance represents a relative URI, and this property is valid only for absolute URIs.

**Answer**

Expect `InvalidOperationException` from `Uri.MakeRelativeUri`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.MakeRelativeUri(uri)
Arrange     This instance represents a relative URI, and this property is valid only for absolute URIs.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Uri.MakeRelativeUri overloads](https://learn.microsoft.com/en-us/dotnet/api/system.uri.makerelativeuri)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Uri, MakeRelativeUri, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Uri.MakeRelativeUri?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-031 --- INumber.Clamp

**question_id:** `case-fault-csharp-031`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `INumber.Clamp(value, min, max)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> min is greater than max.

**Answer**

Expect `ArgumentException` from `INumber.Clamp`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumber`.

```text
Operation   INumber.Clamp(value, min, max)
Arrange     min is greater than max.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [INumber.Clamp overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.inumber-1.clamp)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `INumber, Clamp, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in INumber.Clamp?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-032 --- BigInteger.Log10

**question_id:** `case-fault-csharp-032`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.Log10(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The base 10 log of value is out of range of the Double data type.

**Answer**

Expect `ArgumentOutOfRangeException` from `BigInteger.Log10`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.Log10(value)
Arrange     The base 10 log of value is out of range of the Double data type.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.Log10 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.log10)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, Log10, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.Log10?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-033 --- Environment.GetEnvironmentVariables

**question_id:** `case-fault-csharp-033`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Environment.GetEnvironmentVariables(target)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> target contains an illegal value.

**Answer**

Expect `ArgumentException` from `Environment.GetEnvironmentVariables`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Environment`.

```text
Operation   Environment.GetEnvironmentVariables(target)
Arrange     target contains an illegal value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Environment.GetEnvironmentVariables overloads](https://learn.microsoft.com/en-us/dotnet/api/system.environment.getenvironmentvariables)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Environment, GetEnvironmentVariables, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Environment.GetEnvironmentVariables?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-034 --- TypeDescriptor.CreateInstance

**question_id:** `case-fault-csharp-034`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TypeDescriptor.CreateInstance(provider, objectType, argTypes, args)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> argTypes and args have different number of elements.

**Answer**

Expect `ArgumentException` from `TypeDescriptor.CreateInstance`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.TypeDescriptor`.

```text
Operation   TypeDescriptor.CreateInstance(provider, objectType, argTypes, args)
Arrange     argTypes and args have different number of elements.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TypeDescriptor.CreateInstance overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.typedescriptor.createinstance)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TypeDescriptor, CreateInstance, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TypeDescriptor.CreateInstance?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-035 --- LengthAttribute.IsValid

**question_id:** `case-fault-csharp-035`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `LengthAttribute.IsValid(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> MinimumLength is less than zero or MaximumLength is less than MinimumLength.

**Answer**

Expect `InvalidOperationException` from `LengthAttribute.IsValid`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.LengthAttribute`.

```text
Operation   LengthAttribute.IsValid(value)
Arrange     MinimumLength is less than zero or MaximumLength is less than MinimumLength.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [LengthAttribute.IsValid overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.dataannotations.lengthattribute.isvalid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `LengthAttribute, IsValid, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in LengthAttribute.IsValid?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-036 --- IBinaryInteger.ReadBigEndian

**question_id:** `case-fault-csharp-036`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IBinaryInteger.ReadBigEndian(source, isUnsigned)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> source is not representable by TSelf

**Answer**

Expect `OverflowException` from `IBinaryInteger.ReadBigEndian`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.IBinaryInteger`.

```text
Operation   IBinaryInteger.ReadBigEndian(source, isUnsigned)
Arrange     source is not representable by TSelf
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IBinaryInteger.ReadBigEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.ibinaryinteger-1.readbigendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IBinaryInteger, ReadBigEndian, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IBinaryInteger.ReadBigEndian?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-037 --- Convert.ChangeType

**question_id:** `case-fault-csharp-037`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Convert.ChangeType(value, typeCode)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> typeCode is invalid.

**Answer**

Expect `ArgumentException` from `Convert.ChangeType`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ChangeType(value, typeCode)
Arrange     typeCode is invalid.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Convert.ChangeType overloads](https://learn.microsoft.com/en-us/dotnet/api/system.convert.changetype)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Convert, ChangeType, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Convert.ChangeType?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-038 --- ResourceManager.GetSatelliteContractVersion

**question_id:** `case-fault-csharp-038`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ResourceManager.GetSatelliteContractVersion(a)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The Version found in the assembly a is invalid.

**Answer**

Expect `ArgumentException` from `ResourceManager.GetSatelliteContractVersion`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceManager`.

```text
Operation   ResourceManager.GetSatelliteContractVersion(a)
Arrange     The Version found in the assembly a is invalid.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ResourceManager.GetSatelliteContractVersion overloads](https://learn.microsoft.com/en-us/dotnet/api/system.resources.resourcemanager.getsatellitecontractversion)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ResourceManager, GetSatelliteContractVersion, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ResourceManager.GetSatelliteContractVersion?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-039 --- Enum.HasFlag

**question_id:** `case-fault-csharp-039`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Enum.HasFlag(flag)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> flag is a different type than the current instance.

**Answer**

Expect `ArgumentException` from `Enum.HasFlag`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Enum`.

```text
Operation   Enum.HasFlag(flag)
Arrange     flag is a different type than the current instance.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Enum.HasFlag overloads](https://learn.microsoft.com/en-us/dotnet/api/system.enum.hasflag)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Enum, HasFlag, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Enum.HasFlag?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-040 --- BitConverter.ToInt16

**question_id:** `case-fault-csharp-040`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToInt16(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of value is less than 2.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToInt16`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToInt16(value)
Arrange     The length of value is less than 2.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.toint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToInt16, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToInt16?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-041 --- LicenseManager.Validate

**question_id:** `case-fault-csharp-041`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `LicenseManager.Validate(type)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A License cannot be granted.

**Answer**

Expect `LicenseException` from `LicenseManager.Validate`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.LicenseManager`.

```text
Operation   LicenseManager.Validate(type)
Arrange     A License cannot be granted.
Observe     LicenseException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [LicenseManager.Validate overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.licensemanager.validate)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `LicenseManager, Validate, LicenseException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in LicenseManager.Validate?
- Where would you handle LicenseException if this happened inside a worker?

## case-fault-csharp-042 --- Decimal.GetBits

**question_id:** `case-fault-csharp-042`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Decimal.GetBits(d, destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The destination span was not long enough to store the binary representation.

**Answer**

Expect `ArgumentException` from `Decimal.GetBits`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Decimal`.

```text
Operation   Decimal.GetBits(d, destination)
Arrange     The destination span was not long enough to store the binary representation.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Decimal.GetBits overloads](https://learn.microsoft.com/en-us/dotnet/api/system.decimal.getbits)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Decimal, GetBits, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Decimal.GetBits?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-043 --- Uri.FromHex

**question_id:** `case-fault-csharp-043`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Uri.FromHex(digit)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> digit is not a valid hexadecimal digit (0-9, a-f, A-F).

**Answer**

Expect `ArgumentException` from `Uri.FromHex`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.FromHex(digit)
Arrange     digit is not a valid hexadecimal digit (0-9, a-f, A-F).
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Uri.FromHex overloads](https://learn.microsoft.com/en-us/dotnet/api/system.uri.fromhex)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Uri, FromHex, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Uri.FromHex?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-044 --- BigInteger.ToString

**question_id:** `case-fault-csharp-044`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.ToString(format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> format is not a valid format string.

**Answer**

Expect `FormatException` from `BigInteger.ToString`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.ToString(format)
Arrange     format is not a valid format string.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.ToString overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.tostring)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, ToString, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.ToString?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-csharp-045 --- MinLengthAttribute.IsValid

**question_id:** `case-fault-csharp-045`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MinLengthAttribute.IsValid(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Length is less than zero.

**Answer**

Expect `InvalidOperationException` from `MinLengthAttribute.IsValid`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.MinLengthAttribute`.

```text
Operation   MinLengthAttribute.IsValid(value)
Arrange     Length is less than zero.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MinLengthAttribute.IsValid overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.dataannotations.minlengthattribute.isvalid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MinLengthAttribute, IsValid, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MinLengthAttribute.IsValid?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-046 --- INumberBase.TryConvertToChecked

**question_id:** `case-fault-csharp-046`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `INumberBase.TryConvertToChecked(value, result)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is not representable by TOther.

**Answer**

Expect `OverflowException` from `INumberBase.TryConvertToChecked`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.TryConvertToChecked(value, result)
Arrange     value is not representable by TOther.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [INumberBase.TryConvertToChecked overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.inumberbase-1.tryconverttochecked)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `INumberBase, TryConvertToChecked, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in INumberBase.TryConvertToChecked?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-047 --- BackgroundWorker.ReportProgress

**question_id:** `case-fault-csharp-047`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BackgroundWorker.ReportProgress(percentProgress)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The WorkerReportsProgress property is set to false.

**Answer**

Expect `InvalidOperationException` from `BackgroundWorker.ReportProgress`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.BackgroundWorker`.

```text
Operation   BackgroundWorker.ReportProgress(percentProgress)
Arrange     The WorkerReportsProgress property is set to false.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BackgroundWorker.ReportProgress overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.backgroundworker.reportprogress)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BackgroundWorker, ReportProgress, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BackgroundWorker.ReportProgress?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-048 --- Negative sample size in Random.GetItems

**question_id:** `case-fault-csharp-048`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Random.GetItems(choices, length)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> length is not zero or a positive number.

**Answer**

Expect `ArgumentOutOfRangeException` from `Random.GetItems`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Random`.

```text
Operation   Random.GetItems(choices, length)
Arrange     length is not zero or a positive number.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Random.GetItems overloads](https://learn.microsoft.com/en-us/dotnet/api/system.random.getitems)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Random, GetItems, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Random.GetItems?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-049 --- BitConverter.ToUInt32

**question_id:** `case-fault-csharp-049`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToUInt32(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of value is less than 4.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToUInt32`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToUInt32(value)
Arrange     The length of value is less than 4.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToUInt32 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.touint32)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToUInt32, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToUInt32?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-050 --- Convert.ToHexStringLower

**question_id:** `case-fault-csharp-050`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Convert.ToHexStringLower(bytes)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> bytes is too large to be encoded.

**Answer**

Expect `ArgumentOutOfRangeException` from `Convert.ToHexStringLower`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ToHexStringLower(bytes)
Arrange     bytes is too large to be encoded.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Convert.ToHexStringLower overloads](https://learn.microsoft.com/en-us/dotnet/api/system.convert.tohexstringlower)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Convert, ToHexStringLower, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Convert.ToHexStringLower?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-051 --- Vector.StoreAligned

**question_id:** `case-fault-csharp-051`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Vector.StoreAligned(source, destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> destination is not 16-byte aligned.

**Answer**

Expect `AccessViolationException` from `Vector.StoreAligned`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.StoreAligned(source, destination)
Arrange     destination is not 16-byte aligned.
Observe     AccessViolationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Vector.StoreAligned overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.vector.storealigned)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Vector, StoreAligned, AccessViolationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Vector.StoreAligned?
- Where would you handle AccessViolationException if this happened inside a worker?

## case-fault-csharp-052 --- Uri.GetLeftPart

**question_id:** `case-fault-csharp-052`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Uri.GetLeftPart(part)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified part is not valid.

**Answer**

Expect `ArgumentException` from `Uri.GetLeftPart`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.GetLeftPart(part)
Arrange     The specified part is not valid.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Uri.GetLeftPart overloads](https://learn.microsoft.com/en-us/dotnet/api/system.uri.getleftpart)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Uri, GetLeftPart, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Uri.GetLeftPart?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-053 --- Decimal.ToInt64

**question_id:** `case-fault-csharp-053`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Decimal.ToInt64(d)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> d is less than MinValue or greater than MaxValue.

**Answer**

Expect `OverflowException` from `Decimal.ToInt64`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Decimal`.

```text
Operation   Decimal.ToInt64(d)
Arrange     d is less than MinValue or greater than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Decimal.ToInt64 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.decimal.toint64)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Decimal, ToInt64, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Decimal.ToInt64?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-csharp-054 --- BigInteger.Log

**question_id:** `case-fault-csharp-054`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.Log(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The natural log of value is out of range of the Double data type.

**Answer**

Expect `ArgumentOutOfRangeException` from `BigInteger.Log`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.Log(value)
Arrange     The natural log of value is out of range of the Double data type.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.Log overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.log)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, Log, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.Log?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-055 --- VersionConverter.ConvertFrom

**question_id:** `case-fault-csharp-055`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `VersionConverter.ConvertFrom(context, culture, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is not a valid Version string.

**Answer**

Expect `FormatException` from `VersionConverter.ConvertFrom`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.VersionConverter`.

```text
Operation   VersionConverter.ConvertFrom(context, culture, value)
Arrange     value is not a valid Version string.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [VersionConverter.ConvertFrom overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.versionconverter.convertfrom)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `VersionConverter, ConvertFrom, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in VersionConverter.ConvertFrom?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-csharp-056 --- BitConverter.ToBoolean

**question_id:** `case-fault-csharp-056`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToBoolean(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of value is less than 1.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToBoolean`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToBoolean(value)
Arrange     The length of value is less than 1.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToBoolean overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.toboolean)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToBoolean, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToBoolean?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-057 --- BigInteger.Parse

**question_id:** `case-fault-csharp-057`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BigInteger.Parse(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is not in the correct format.

**Answer**

Expect `FormatException` from `BigInteger.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.Parse(value)
Arrange     value is not in the correct format.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BigInteger.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BigInteger, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BigInteger.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-csharp-058 --- Vector4.CopyTo

**question_id:** `case-fault-csharp-058`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Vector4.CopyTo(destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The number of elements in the source vector is greater than the number of elements available in the destination span.

**Answer**

Expect `ArgumentException` from `Vector4.CopyTo`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector4`.

```text
Operation   Vector4.CopyTo(destination)
Arrange     The number of elements in the source vector is greater than the number of elements available in the destination span.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Vector4.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.vector4.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Vector4, CopyTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Vector4.CopyTo?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-059 --- BitConverter.ToChar

**question_id:** `case-fault-csharp-059`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitConverter.ToChar(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of value is less than the length of a Char.

**Answer**

Expect `ArgumentOutOfRangeException` from `BitConverter.ToChar`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToChar(value)
Arrange     The length of value is less than the length of a Char.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitConverter.ToChar overloads](https://learn.microsoft.com/en-us/dotnet/api/system.bitconverter.tochar)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitConverter, ToChar, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitConverter.ToChar?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-csharp-060 --- INumberBase.TryParse

**question_id:** `case-fault-csharp-060`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `INumberBase.TryParse(s, style, provider, result)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> style is not a supported NumberStyles value.

**Answer**

Expect `ArgumentException` from `INumberBase.TryParse`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.TryParse(s, style, provider, result)
Arrange     style is not a supported NumberStyles value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [INumberBase.TryParse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.inumberbase-1.tryparse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `INumberBase, TryParse, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in INumberBase.TryParse?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-csharp-061 --- Enum.TryFormat

**question_id:** `case-fault-csharp-061`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Enum.TryFormat(value, destination, charsWritten, format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The format parameter contains an invalid value.

**Answer**

Expect `FormatException` from `Enum.TryFormat`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Enum`.

```text
Operation   Enum.TryFormat(value, destination, charsWritten, format)
Arrange     The format parameter contains an invalid value.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Enum.TryFormat overloads](https://learn.microsoft.com/en-us/dotnet/api/system.enum.tryformat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Enum, TryFormat, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Enum.TryFormat?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-csharp-062 --- Guid.ParseExact

**question_id:** `case-fault-csharp-062`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Guid.ParseExact(input, format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> input is not in the format specified by format.

**Answer**

Expect `FormatException` from `Guid.ParseExact`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Guid`.

```text
Operation   Guid.ParseExact(input, format)
Arrange     input is not in the format specified by format.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Guid.ParseExact overloads](https://learn.microsoft.com/en-us/dotnet/api/system.guid.parseexact)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Guid, ParseExact, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Guid.ParseExact?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-csharp-063 --- MaxLengthAttribute.IsValid

**question_id:** `case-fault-csharp-063`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MaxLengthAttribute.IsValid(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Length is zero or less than negative one.

**Answer**

Expect `InvalidOperationException` from `MaxLengthAttribute.IsValid`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.MaxLengthAttribute`.

```text
Operation   MaxLengthAttribute.IsValid(value)
Arrange     Length is zero or less than negative one.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MaxLengthAttribute.IsValid overloads](https://learn.microsoft.com/en-us/dotnet/api/system.componentmodel.dataannotations.maxlengthattribute.isvalid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MaxLengthAttribute, IsValid, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MaxLengthAttribute.IsValid?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-csharp-064 --- Convert.ToDateTime

**question_id:** `case-fault-csharp-064`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Convert.ToDateTime(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This conversion is not supported.

**Answer**

Expect `InvalidCastException` from `Convert.ToDateTime`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ToDateTime(value)
Arrange     This conversion is not supported.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Convert.ToDateTime overloads](https://learn.microsoft.com/en-us/dotnet/api/system.convert.todatetime)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Convert, ToDateTime, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Convert.ToDateTime?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-csharp-065 --- Uri.GetComponents

**question_id:** `case-fault-csharp-065`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Uri.GetComponents(components, format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The current Uri is not an absolute URI. Relative URIs cannot be used with this method.

**Answer**

Expect `InvalidOperationException` from `Uri.GetComponents`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.GetComponents(components, format)
Arrange     The current Uri is not an absolute URI. Relative URIs cannot be used with this method.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Uri.GetComponents overloads](https://learn.microsoft.com/en-us/dotnet/api/system.uri.getcomponents)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Uri, GetComponents, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Uri.GetComponents?
- Where would you handle InvalidOperationException if this happened inside a worker?

# TOPIC --- Collections and buffers - failure analysis
**topic_id:** `case-fault-dn-memory`
**priority:** `Strong`

## case-fault-dn-memory-001 --- Array.Reverse

**question_id:** `case-fault-dn-memory-001`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Array.Reverse(array)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> array is multidimensional.

**Answer**

Expect `RankException` from `Array.Reverse`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.Reverse(array)
Arrange     array is multidimensional.
Observe     RankException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Array.Reverse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.array.reverse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Array, Reverse, RankException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Array.Reverse?
- Where would you handle RankException if this happened inside a worker?

## case-fault-dn-memory-002 --- ImmutableArrayExtensions.Last

**question_id:** `case-fault-dn-memory-002`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ImmutableArrayExtensions.Last(builder)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection is empty.

**Answer**

Expect `InvalidOperationException` from `ImmutableArrayExtensions.Last`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.ImmutableArrayExtensions`.

```text
Operation   ImmutableArrayExtensions.Last(builder)
Arrange     The collection is empty.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ImmutableArrayExtensions.Last overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.immutablearrayextensions.last)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableArrayExtensions, Last, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableArrayExtensions.Last?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-003 --- ConcurrentDictionary.AddOrUpdate

**question_id:** `case-fault-dn-memory-003`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ConcurrentDictionary.AddOrUpdate(key, addValueFactory, updateValueFactory)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The dictionary contains too many elements.

**Answer**

Expect `OverflowException` from `ConcurrentDictionary.AddOrUpdate`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.ConcurrentDictionary`.

```text
Operation   ConcurrentDictionary.AddOrUpdate(key, addValueFactory, updateValueFactory)
Arrange     The dictionary contains too many elements.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ConcurrentDictionary.AddOrUpdate overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.concurrent.concurrentdictionary-2.addorupdate)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ConcurrentDictionary, AddOrUpdate, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ConcurrentDictionary.AddOrUpdate?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-dn-memory-004 --- ICollection.Add

**question_id:** `case-fault-dn-memory-004`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ICollection.Add(item)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The ICollection is read-only.

**Answer**

Expect `NotSupportedException` from `ICollection.Add`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.ICollection`.

```text
Operation   ICollection.Add(item)
Arrange     The ICollection is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ICollection.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.icollection-1.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ICollection, Add, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ICollection.Add?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-memory-005 --- NameValueCollection.GetValues

**question_id:** `case-fault-dn-memory-005`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `NameValueCollection.GetValues(index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is outside the valid range of indexes for the collection.

**Answer**

Expect `ArgumentOutOfRangeException` from `NameValueCollection.GetValues`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.NameValueCollection`.

```text
Operation   NameValueCollection.GetValues(index)
Arrange     index is outside the valid range of indexes for the collection.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [NameValueCollection.GetValues overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.namevaluecollection.getvalues)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `NameValueCollection, GetValues, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in NameValueCollection.GetValues?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-006 --- IProducerConsumerCollection.CopyTo

**question_id:** `case-fault-dn-memory-006`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IProducerConsumerCollection.CopyTo(array, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is less than zero.

**Answer**

Expect `ArgumentOutOfRangeException` from `IProducerConsumerCollection.CopyTo`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.IProducerConsumerCollection`.

```text
Operation   IProducerConsumerCollection.CopyTo(array, index)
Arrange     index is less than zero.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IProducerConsumerCollection.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.concurrent.iproducerconsumercollection-1.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IProducerConsumerCollection, CopyTo, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IProducerConsumerCollection.CopyTo?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-007 --- BlockingCollection.CopyTo

**question_id:** `case-fault-dn-memory-007`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BlockingCollection.CopyTo(array, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The index argument is less than zero.

**Answer**

Expect `ArgumentOutOfRangeException` from `BlockingCollection.CopyTo`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.BlockingCollection`.

```text
Operation   BlockingCollection.CopyTo(array, index)
Arrange     The index argument is less than zero.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BlockingCollection.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.concurrent.blockingcollection-1.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BlockingCollection, CopyTo, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BlockingCollection.CopyTo?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-008 --- BinaryPrimitives.ReadUIntPtrBigEndian

**question_id:** `case-fault-dn-memory-008`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.ReadUIntPtrBigEndian(source)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> source is too small to contain a UIntPtr.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.ReadUIntPtrBigEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.ReadUIntPtrBigEndian(source)
Arrange     source is too small to contain a UIntPtr.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.ReadUIntPtrBigEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.readuintptrbigendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, ReadUIntPtrBigEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.ReadUIntPtrBigEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-009 --- BitVector32.CreateMask

**question_id:** `case-fault-dn-memory-009`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitVector32.CreateMask(previous)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> previous indicates the last bit flag in the BitVector32.

**Answer**

Expect `InvalidOperationException` from `BitVector32.CreateMask`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.BitVector32`.

```text
Operation   BitVector32.CreateMask(previous)
Arrange     previous indicates the last bit flag in the BitVector32.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitVector32.CreateMask overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.bitvector32.createmask)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitVector32, CreateMask, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitVector32.CreateMask?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-010 --- BitArray.Or

**question_id:** `case-fault-dn-memory-010`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BitArray.Or(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value and the current BitArray do not have the same number of elements.

**Answer**

Expect `ArgumentException` from `BitArray.Or`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.BitArray`.

```text
Operation   BitArray.Or(value)
Arrange     value and the current BitArray do not have the same number of elements.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BitArray.Or overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.bitarray.or)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BitArray, Or, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BitArray.Or?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-011 --- CollectionExtensions.CopyTo

**question_id:** `case-fault-dn-memory-011`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CollectionExtensions.CopyTo(list, destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The number of elements in the source List is greater than the number of elements that the destination span can contain.

**Answer**

Expect `ArgumentException` from `CollectionExtensions.CopyTo`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.CollectionExtensions`.

```text
Operation   CollectionExtensions.CopyTo(list, destination)
Arrange     The number of elements in the source List is greater than the number of elements that the destination span can contain.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CollectionExtensions.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.collectionextensions.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CollectionExtensions, CopyTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CollectionExtensions.CopyTo?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-012 --- SortedList.SetByIndex

**question_id:** `case-fault-dn-memory-012`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SortedList.SetByIndex(index, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is outside the range of valid indexes for the SortedList object.

**Answer**

Expect `ArgumentOutOfRangeException` from `SortedList.SetByIndex`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.SortedList`.

```text
Operation   SortedList.SetByIndex(index, value)
Arrange     index is outside the range of valid indexes for the SortedList object.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SortedList.SetByIndex overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.sortedlist.setbyindex)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SortedList, SetByIndex, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SortedList.SetByIndex?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-013 --- ImmutableList.BinarySearch

**question_id:** `case-fault-dn-memory-013`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ImmutableList.BinarySearch(index, count, item, comparer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> comparer is null, and the default comparer cannot find a comparer implementation for type T.

**Answer**

Expect `InvalidOperationException` from `ImmutableList.BinarySearch`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableList`.

```text
Operation   ImmutableList.BinarySearch(index, count, item, comparer)
Arrange     comparer is null, and the default comparer cannot find a comparer implementation for type T.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ImmutableList.BinarySearch overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablelist-1.binarysearch)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableList, BinarySearch, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableList.BinarySearch?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-014 --- BinaryPrimitives.ReadInt64LittleEndian

**question_id:** `case-fault-dn-memory-014`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.ReadInt64LittleEndian(source)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> source is too small to contain an Int64.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.ReadInt64LittleEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.ReadInt64LittleEndian(source)
Arrange     source is too small to contain an Int64.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.ReadInt64LittleEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.readint64littleendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, ReadInt64LittleEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.ReadInt64LittleEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-015 --- Expression.NotEqual

**question_id:** `case-fault-dn-memory-015`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.NotEqual(left, right)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The inequality operator is not defined for left.Type and right.Type.

**Answer**

Expect `InvalidOperationException` from `Expression.NotEqual`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.NotEqual(left, right)
Arrange     The inequality operator is not defined for left.Type and right.Type.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.NotEqual overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.notequal)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, NotEqual, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.NotEqual?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-016 --- Array.GetValue

**question_id:** `case-fault-dn-memory-016`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Array.GetValue(indices)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Any element in indices is outside the range of valid indexes for the corresponding dimension of the current Array.

**Answer**

Expect `ArgumentOutOfRangeException` from `Array.GetValue`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.GetValue(indices)
Arrange     Any element in indices is outside the range of valid indexes for the corresponding dimension of the current Array.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Array.GetValue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.array.getvalue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Array, GetValue, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Array.GetValue?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-017 --- NameObjectCollectionBase.BaseGetAllValues

**question_id:** `case-fault-dn-memory-017`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `NameObjectCollectionBase.BaseGetAllValues(type)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> type is not a valid Type.

**Answer**

Expect `ArgumentException` from `NameObjectCollectionBase.BaseGetAllValues`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.NameObjectCollectionBase`.

```text
Operation   NameObjectCollectionBase.BaseGetAllValues(type)
Arrange     type is not a valid Type.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [NameObjectCollectionBase.BaseGetAllValues overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.nameobjectcollectionbase.basegetallvalues)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `NameObjectCollectionBase, BaseGetAllValues, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in NameObjectCollectionBase.BaseGetAllValues?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-018 --- SortedList.Contains

**question_id:** `case-fault-dn-memory-018`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SortedList.Contains(key)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The comparer throws an exception.

**Answer**

Expect `InvalidOperationException` from `SortedList.Contains`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.SortedList`.

```text
Operation   SortedList.Contains(key)
Arrange     The comparer throws an exception.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SortedList.Contains overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.sortedlist.contains)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SortedList, Contains, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SortedList.Contains?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-019 --- ImmutableSortedDictionary.Add

**question_id:** `case-fault-dn-memory-019`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ImmutableSortedDictionary.Add(key, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The given key already exists in the dictionary but has a different value.

**Answer**

Expect `ArgumentException` from `ImmutableSortedDictionary.Add`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableSortedDictionary`.

```text
Operation   ImmutableSortedDictionary.Add(key, value)
Arrange     The given key already exists in the dictionary but has a different value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ImmutableSortedDictionary.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablesorteddictionary-2.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableSortedDictionary, Add, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableSortedDictionary.Add?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-020 --- ArrayBufferWriter.GetMemory

**question_id:** `case-fault-dn-memory-020`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ArrayBufferWriter.GetMemory(sizeHint)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> sizeHint is negative.

**Answer**

Expect `ArgumentException` from `ArrayBufferWriter.GetMemory`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.ArrayBufferWriter`.

```text
Operation   ArrayBufferWriter.GetMemory(sizeHint)
Arrange     sizeHint is negative.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ArrayBufferWriter.GetMemory overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.arraybufferwriter-1.getmemory)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ArrayBufferWriter, GetMemory, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ArrayBufferWriter.GetMemory?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-021 --- Expression.LessThanOrEqual

**question_id:** `case-fault-dn-memory-021`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.LessThanOrEqual(left, right)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The "less than or equal" operator is not defined for left.Type and right.Type.

**Answer**

Expect `InvalidOperationException` from `Expression.LessThanOrEqual`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.LessThanOrEqual(left, right)
Arrange     The "less than or equal" operator is not defined for left.Type and right.Type.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.LessThanOrEqual overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.lessthanorequal)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, LessThanOrEqual, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.LessThanOrEqual?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-022 --- ExpressionVisitor.VisitAndConvert

**question_id:** `case-fault-dn-memory-022`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ExpressionVisitor.VisitAndConvert(nodes, callerName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The visit method for one of the expressions returned a different type.

**Answer**

Expect `InvalidOperationException` from `ExpressionVisitor.VisitAndConvert`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.ExpressionVisitor`.

```text
Operation   ExpressionVisitor.VisitAndConvert(nodes, callerName)
Arrange     The visit method for one of the expressions returned a different type.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ExpressionVisitor.VisitAndConvert overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expressionvisitor.visitandconvert)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ExpressionVisitor, VisitAndConvert, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ExpressionVisitor.VisitAndConvert?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-023 --- Expression.ConvertChecked

**question_id:** `case-fault-dn-memory-023`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.ConvertChecked(expression, type)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> No conversion operator is defined between expression.Type and type.

**Answer**

Expect `InvalidOperationException` from `Expression.ConvertChecked`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.ConvertChecked(expression, type)
Arrange     No conversion operator is defined between expression.Type and type.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.ConvertChecked overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.convertchecked)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, ConvertChecked, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.ConvertChecked?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-024 --- BinaryPrimitives.WriteInt64BigEndian

**question_id:** `case-fault-dn-memory-024`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.WriteInt64BigEndian(destination, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> destination is too small to contain an Int64.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.WriteInt64BigEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteInt64BigEndian(destination, value)
Arrange     destination is too small to contain an Int64.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.WriteInt64BigEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.writeint64bigendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, WriteInt64BigEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.WriteInt64BigEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-025 --- BinaryPrimitives.ReadDoubleLittleEndian

**question_id:** `case-fault-dn-memory-025`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.ReadDoubleLittleEndian(source)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> source is too small to contain a Double.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.ReadDoubleLittleEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.ReadDoubleLittleEndian(source)
Arrange     source is too small to contain a Double.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.ReadDoubleLittleEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.readdoublelittleendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, ReadDoubleLittleEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.ReadDoubleLittleEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-026 --- ArrayList.ToArray

**question_id:** `case-fault-dn-memory-026`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ArrayList.ToArray(type)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of the source ArrayList cannot be cast automatically to the specified type.

**Answer**

Expect `InvalidCastException` from `ArrayList.ToArray`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.ToArray(type)
Arrange     The type of the source ArrayList cannot be cast automatically to the specified type.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ArrayList.ToArray overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.arraylist.toarray)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ArrayList, ToArray, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ArrayList.ToArray?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-dn-memory-027 --- Dictionary.EnsureCapacity

**question_id:** `case-fault-dn-memory-027`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Dictionary.EnsureCapacity(capacity)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> capacity is less than 0.

**Answer**

Expect `ArgumentOutOfRangeException` from `Dictionary.EnsureCapacity`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.Dictionary`.

```text
Operation   Dictionary.EnsureCapacity(capacity)
Arrange     capacity is less than 0.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Dictionary.EnsureCapacity overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.dictionary-2.ensurecapacity)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Dictionary, EnsureCapacity, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Dictionary.EnsureCapacity?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-028 --- IProducerConsumerCollection.TryAdd

**question_id:** `case-fault-dn-memory-028`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IProducerConsumerCollection.TryAdd(item)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The item was invalid for this collection.

**Answer**

Expect `ArgumentException` from `IProducerConsumerCollection.TryAdd`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.IProducerConsumerCollection`.

```text
Operation   IProducerConsumerCollection.TryAdd(item)
Arrange     The item was invalid for this collection.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IProducerConsumerCollection.TryAdd overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.concurrent.iproducerconsumercollection-1.tryadd)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IProducerConsumerCollection, TryAdd, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IProducerConsumerCollection.TryAdd?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-029 --- BlockingCollection.TryTake

**question_id:** `case-fault-dn-memory-029`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BlockingCollection.TryTake(item)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The underlying collection was modified outside of this BlockingCollection instance.

**Answer**

Expect `InvalidOperationException` from `BlockingCollection.TryTake`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.BlockingCollection`.

```text
Operation   BlockingCollection.TryTake(item)
Arrange     The underlying collection was modified outside of this BlockingCollection instance.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BlockingCollection.TryTake overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.concurrent.blockingcollection-1.trytake)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BlockingCollection, TryTake, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BlockingCollection.TryTake?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-030 --- LinkedList.OnDeserialization

**question_id:** `case-fault-dn-memory-030`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `LinkedList.OnDeserialization(sender)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The SerializationInfo object associated with the current LinkedList instance is invalid.

**Answer**

Expect `SerializationException` from `LinkedList.OnDeserialization`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.LinkedList`.

```text
Operation   LinkedList.OnDeserialization(sender)
Arrange     The SerializationInfo object associated with the current LinkedList instance is invalid.
Observe     SerializationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [LinkedList.OnDeserialization overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.linkedlist-1.ondeserialization)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `LinkedList, OnDeserialization, SerializationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in LinkedList.OnDeserialization?
- Where would you handle SerializationException if this happened inside a worker?

## case-fault-dn-memory-031 --- Enumerable.Sum

**question_id:** `case-fault-dn-memory-031`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Enumerable.Sum(source)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The sum is larger than MaxValue.

**Answer**

Expect `OverflowException` from `Enumerable.Sum`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Enumerable`.

```text
Operation   Enumerable.Sum(source)
Arrange     The sum is larger than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Enumerable.Sum overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable.sum)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Enumerable, Sum, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Enumerable.Sum?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-dn-memory-032 --- Expression.Lambda

**question_id:** `case-fault-dn-memory-032`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.Lambda(body, parameters)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> parameters contains more than sixteen elements.

**Answer**

Expect `ArgumentException` from `Expression.Lambda`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.Lambda(body, parameters)
Arrange     parameters contains more than sixteen elements.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.Lambda overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.lambda)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, Lambda, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.Lambda?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-033 --- Array.Resize

**question_id:** `case-fault-dn-memory-033`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Array.Resize(array, newSize)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> newSize is less than zero.

**Answer**

Expect `ArgumentOutOfRangeException` from `Array.Resize`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.Resize(array, newSize)
Arrange     newSize is less than zero.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Array.Resize overloads](https://learn.microsoft.com/en-us/dotnet/api/system.array.resize)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Array, Resize, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Array.Resize?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-034 --- ArrayList.Reverse

**question_id:** `case-fault-dn-memory-034`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ArrayList.Reverse(index, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The ArrayList is read-only.

**Answer**

Expect `NotSupportedException` from `ArrayList.Reverse`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.Reverse(index, count)
Arrange     The ArrayList is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ArrayList.Reverse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.arraylist.reverse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ArrayList, Reverse, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ArrayList.Reverse?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-memory-035 --- Expression.AddChecked

**question_id:** `case-fault-dn-memory-035`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.AddChecked(left, right)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The addition operator is not defined for left.Type and right.Type.

**Answer**

Expect `InvalidOperationException` from `Expression.AddChecked`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.AddChecked(left, right)
Arrange     The addition operator is not defined for left.Type and right.Type.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.AddChecked overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.addchecked)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, AddChecked, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.AddChecked?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-036 --- OrderedDictionary.RemoveAt

**question_id:** `case-fault-dn-memory-036`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `OrderedDictionary.RemoveAt(index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is less than 0 or greater than or equal to Count.

**Answer**

Expect `ArgumentOutOfRangeException` from `OrderedDictionary.RemoveAt`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.OrderedDictionary`.

```text
Operation   OrderedDictionary.RemoveAt(index)
Arrange     index is less than 0 or greater than or equal to Count.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [OrderedDictionary.RemoveAt overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.ordereddictionary-2.removeat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `OrderedDictionary, RemoveAt, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in OrderedDictionary.RemoveAt?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-037 --- Expression.Negate

**question_id:** `case-fault-dn-memory-037`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.Negate(expression)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The unary minus operator is not defined for expression.Type.

**Answer**

Expect `InvalidOperationException` from `Expression.Negate`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.Negate(expression)
Arrange     The unary minus operator is not defined for expression.Type.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.Negate overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.negate)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, Negate, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.Negate?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-038 --- ImmutableList.ItemRef

**question_id:** `case-fault-dn-memory-038`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ImmutableList.ItemRef(index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is negative or not less than Count.

**Answer**

Expect `ArgumentOutOfRangeException` from `ImmutableList.ItemRef`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableList`.

```text
Operation   ImmutableList.ItemRef(index)
Arrange     index is negative or not less than Count.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ImmutableList.ItemRef overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablelist-1.itemref)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableList, ItemRef, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableList.ItemRef?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-039 --- BinaryPrimitives.WriteIntPtrLittleEndian

**question_id:** `case-fault-dn-memory-039`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.WriteIntPtrLittleEndian(destination, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> destination is too small to contain a IntPtr.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.WriteIntPtrLittleEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteIntPtrLittleEndian(destination, value)
Arrange     destination is too small to contain a IntPtr.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.WriteIntPtrLittleEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.writeintptrlittleendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, WriteIntPtrLittleEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.WriteIntPtrLittleEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-040 --- ImmutableQueue.Dequeue

**question_id:** `case-fault-dn-memory-040`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ImmutableQueue.Dequeue(queue, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The stack is empty.

**Answer**

Expect `InvalidOperationException` from `ImmutableQueue.Dequeue`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableQueue`.

```text
Operation   ImmutableQueue.Dequeue(queue, value)
Arrange     The stack is empty.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ImmutableQueue.Dequeue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablequeue.dequeue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableQueue, Dequeue, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableQueue.Dequeue?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-041 --- ImmutableArrayExtensions.SingleOrDefault

**question_id:** `case-fault-dn-memory-041`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ImmutableArrayExtensions.SingleOrDefault(immutableArray)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> immutableArray contains more than one element.

**Answer**

Expect `InvalidOperationException` from `ImmutableArrayExtensions.SingleOrDefault`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.ImmutableArrayExtensions`.

```text
Operation   ImmutableArrayExtensions.SingleOrDefault(immutableArray)
Arrange     immutableArray contains more than one element.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ImmutableArrayExtensions.SingleOrDefault overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.immutablearrayextensions.singleordefault)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableArrayExtensions, SingleOrDefault, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableArrayExtensions.SingleOrDefault?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-042 --- StringDictionary.Remove

**question_id:** `case-fault-dn-memory-042`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringDictionary.Remove(key)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The StringDictionary is read-only.

**Answer**

Expect `NotSupportedException` from `StringDictionary.Remove`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.StringDictionary`.

```text
Operation   StringDictionary.Remove(key)
Arrange     The StringDictionary is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringDictionary.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.stringdictionary.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringDictionary, Remove, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringDictionary.Remove?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-memory-043 --- MemoryExtensions.AsSpan

**question_id:** `case-fault-dn-memory-043`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryExtensions.AsSpan(text, range)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> range's start index is greater than its end index.

**Answer**

Expect `ArgumentOutOfRangeException` from `MemoryExtensions.AsSpan`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.MemoryExtensions`.

```text
Operation   MemoryExtensions.AsSpan(text, range)
Arrange     range's start index is greater than its end index.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MemoryExtensions.AsSpan overloads](https://learn.microsoft.com/en-us/dotnet/api/system.memoryextensions.asspan)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryExtensions, AsSpan, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryExtensions.AsSpan?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-044 --- ArrayList.Sort

**question_id:** `case-fault-dn-memory-044`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ArrayList.Sort(index, count, comparer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An error occurred while comparing two elements.

**Answer**

Expect `InvalidOperationException` from `ArrayList.Sort`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.Sort(index, count, comparer)
Arrange     An error occurred while comparing two elements.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ArrayList.Sort overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.arraylist.sort)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ArrayList, Sort, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ArrayList.Sort?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-045 --- BinaryPrimitives.WriteUInt16LittleEndian

**question_id:** `case-fault-dn-memory-045`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.WriteUInt16LittleEndian(destination, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> destination is too small to contain a UInt16.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.WriteUInt16LittleEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteUInt16LittleEndian(destination, value)
Arrange     destination is too small to contain a UInt16.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.WriteUInt16LittleEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.writeuint16littleendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, WriteUInt16LittleEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.WriteUInt16LittleEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-046 --- BinaryPrimitives.WriteDoubleLittleEndian

**question_id:** `case-fault-dn-memory-046`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `BinaryPrimitives.WriteDoubleLittleEndian(destination, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> destination is too small to contain a Double.

**Answer**

Expect `ArgumentOutOfRangeException` from `BinaryPrimitives.WriteDoubleLittleEndian`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteDoubleLittleEndian(destination, value)
Arrange     destination is too small to contain a Double.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [BinaryPrimitives.WriteDoubleLittleEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.writedoublelittleendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, WriteDoubleLittleEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.WriteDoubleLittleEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-047 --- IDictionary.Add

**question_id:** `case-fault-dn-memory-047`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IDictionary.Add(key, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The IDictionary is read-only.

**Answer**

Expect `NotSupportedException` from `IDictionary.Add`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.IDictionary`.

```text
Operation   IDictionary.Add(key, value)
Arrange     The IDictionary is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IDictionary.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.idictionary-2.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IDictionary, Add, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IDictionary.Add?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-memory-048 --- Expression.Call

**question_id:** `case-fault-dn-memory-048`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.Call(instance, method)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> instance.Type is not assignable to the declaring type of the method represented by method.

**Answer**

Expect `ArgumentException` from `Expression.Call`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.Call(instance, method)
Arrange     instance.Type is not assignable to the declaring type of the method represented by method.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Expression.Call overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expression.call)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Expression, Call, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Expression.Call?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-049 --- Array.CopyTo

**question_id:** `case-fault-dn-memory-049`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Array.CopyTo(array, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> At least one element in the source Array cannot be cast to the type of destination array.

**Answer**

Expect `InvalidCastException` from `Array.CopyTo`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.CopyTo(array, index)
Arrange     At least one element in the source Array cannot be cast to the type of destination array.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Array.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.array.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Array, CopyTo, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Array.CopyTo?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-dn-memory-050 --- KeyCollection.CopyTo

**question_id:** `case-fault-dn-memory-050`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `KeyCollection.CopyTo(array, arrayIndex)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> arrayIndex is less than 0.

**Answer**

Expect `ArgumentOutOfRangeException` from `KeyCollection.CopyTo`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ObjectModel.ReadOnlyDictionary.KeyCollection`.

```text
Operation   KeyCollection.CopyTo(array, arrayIndex)
Arrange     arrayIndex is less than 0.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [KeyCollection.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.objectmodel.readonlydictionary-2.keycollection.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `KeyCollection, CopyTo, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in KeyCollection.CopyTo?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-051 --- ArrayList.GetRange

**question_id:** `case-fault-dn-memory-051`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ArrayList.GetRange(index, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index and count do not denote a valid range of elements in the ArrayList.

**Answer**

Expect `ArgumentException` from `ArrayList.GetRange`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.GetRange(index, count)
Arrange     index and count do not denote a valid range of elements in the ArrayList.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ArrayList.GetRange overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.arraylist.getrange)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ArrayList, GetRange, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ArrayList.GetRange?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-052 --- ArrayList.IndexOf

**question_id:** `case-fault-dn-memory-052`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ArrayList.IndexOf(value, startIndex)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> startIndex is outside the range of valid indexes for the ArrayList.

**Answer**

Expect `ArgumentOutOfRangeException` from `ArrayList.IndexOf`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.IndexOf(value, startIndex)
Arrange     startIndex is outside the range of valid indexes for the ArrayList.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ArrayList.IndexOf overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.arraylist.indexof)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ArrayList, IndexOf, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ArrayList.IndexOf?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-053 --- List.IndexOf

**question_id:** `case-fault-dn-memory-053`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `List.IndexOf(item, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is outside the range of valid indexes for the List.

**Answer**

Expect `ArgumentOutOfRangeException` from `List.IndexOf`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.List`.

```text
Operation   List.IndexOf(item, index)
Arrange     index is outside the range of valid indexes for the List.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [List.IndexOf overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1.indexof)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `List, IndexOf, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in List.IndexOf?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-054 --- ConcurrentStack.PushRange

**question_id:** `case-fault-dn-memory-054`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ConcurrentStack.PushRange(items, startIndex, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> startIndex + count is greater than the length of items.

**Answer**

Expect `ArgumentException` from `ConcurrentStack.PushRange`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.ConcurrentStack`.

```text
Operation   ConcurrentStack.PushRange(items, startIndex, count)
Arrange     startIndex + count is greater than the length of items.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ConcurrentStack.PushRange overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.concurrent.concurrentstack-1.pushrange)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ConcurrentStack, PushRange, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ConcurrentStack.PushRange?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-055 --- Enumerable.Count

**question_id:** `case-fault-dn-memory-055`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Enumerable.Count(source)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The number of elements in source is larger than MaxValue.

**Answer**

Expect `OverflowException` from `Enumerable.Count`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Enumerable`.

```text
Operation   Enumerable.Count(source)
Arrange     The number of elements in source is larger than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Enumerable.Count overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable.count)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Enumerable, Count, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Enumerable.Count?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-dn-memory-056 --- OrderedDictionary.Insert

**question_id:** `case-fault-dn-memory-056`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `OrderedDictionary.Insert(index, key, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This collection is read-only.

**Answer**

Expect `NotSupportedException` from `OrderedDictionary.Insert`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.OrderedDictionary`.

```text
Operation   OrderedDictionary.Insert(index, key, value)
Arrange     This collection is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [OrderedDictionary.Insert overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.ordereddictionary.insert)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `OrderedDictionary, Insert, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in OrderedDictionary.Insert?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-memory-057 --- List.RemoveRange

**question_id:** `case-fault-dn-memory-057`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `List.RemoveRange(index, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index and count do not denote a valid range of elements in the List.

**Answer**

Expect `ArgumentException` from `List.RemoveRange`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.List`.

```text
Operation   List.RemoveRange(index, count)
Arrange     index and count do not denote a valid range of elements in the List.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [List.RemoveRange overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1.removerange)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `List, RemoveRange, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in List.RemoveRange?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-058 --- SequenceReader.Rewind

**question_id:** `case-fault-dn-memory-058`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `SequenceReader.Rewind(count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> count is negative or greater than Consumed.

**Answer**

Expect `ArgumentOutOfRangeException` from `SequenceReader.Rewind`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.SequenceReader`.

```text
Operation   SequenceReader.Rewind(count)
Arrange     count is negative or greater than Consumed.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [SequenceReader.Rewind overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.sequencereader-1.rewind)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `SequenceReader, Rewind, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in SequenceReader.Rewind?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-059 --- OrderedDictionary.Add

**question_id:** `case-fault-dn-memory-059`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `OrderedDictionary.Add(key, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An element with the same key already exists in the OrderedDictionary.

**Answer**

Expect `ArgumentException` from `OrderedDictionary.Add`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.OrderedDictionary`.

```text
Operation   OrderedDictionary.Add(key, value)
Arrange     An element with the same key already exists in the OrderedDictionary.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [OrderedDictionary.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.ordereddictionary-2.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `OrderedDictionary, Add, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in OrderedDictionary.Add?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-060 --- Hashtable.GetObjectData

**question_id:** `case-fault-dn-memory-060`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Hashtable.GetObjectData(info, context)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection was modified.

**Answer**

Expect `InvalidOperationException` from `Hashtable.GetObjectData`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Hashtable`.

```text
Operation   Hashtable.GetObjectData(info, context)
Arrange     The collection was modified.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Hashtable.GetObjectData overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.hashtable.getobjectdata)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Hashtable, GetObjectData, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Hashtable.GetObjectData?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-061 --- LinkedList.Remove

**question_id:** `case-fault-dn-memory-061`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `LinkedList.Remove(node)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> node is not in the current LinkedList.

**Answer**

Expect `InvalidOperationException` from `LinkedList.Remove`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.LinkedList`.

```text
Operation   LinkedList.Remove(node)
Arrange     node is not in the current LinkedList.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [LinkedList.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.linkedlist-1.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `LinkedList, Remove, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in LinkedList.Remove?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-062 --- Base64Url.GetMaxDecodedLength

**question_id:** `case-fault-dn-memory-062`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Base64Url.GetMaxDecodedLength(base64Length)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified base64Length is less than 0.

**Answer**

Expect `ArgumentOutOfRangeException` from `Base64Url.GetMaxDecodedLength`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Text.Base64Url`.

```text
Operation   Base64Url.GetMaxDecodedLength(base64Length)
Arrange     The specified base64Length is less than 0.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Base64Url.GetMaxDecodedLength overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.text.base64url.getmaxdecodedlength)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Base64Url, GetMaxDecodedLength, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Base64Url.GetMaxDecodedLength?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-063 --- Base64.GetMaxEncodedToUtf8Length

**question_id:** `case-fault-dn-memory-063`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Base64.GetMaxEncodedToUtf8Length(length)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> length is less than 0 or larger than 1610612733 (since encode inflates the data by 4/3).

**Answer**

Expect `ArgumentOutOfRangeException` from `Base64.GetMaxEncodedToUtf8Length`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Text.Base64`.

```text
Operation   Base64.GetMaxEncodedToUtf8Length(length)
Arrange     length is less than 0 or larger than 1610612733 (since encode inflates the data by 4/3).
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Base64.GetMaxEncodedToUtf8Length overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.text.base64.getmaxencodedtoutf8length)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Base64, GetMaxEncodedToUtf8Length, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Base64.GetMaxEncodedToUtf8Length?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-064 --- Stack.CopyTo

**question_id:** `case-fault-dn-memory-064`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Stack.CopyTo(array, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of the source Stack cannot be cast automatically to the type of the destination array.

**Answer**

Expect `InvalidCastException` from `Stack.CopyTo`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Stack`.

```text
Operation   Stack.CopyTo(array, index)
Arrange     The type of the source Stack cannot be cast automatically to the type of the destination array.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Stack.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.stack.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Stack, CopyTo, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Stack.CopyTo?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-dn-memory-065 --- ListDictionary.CopyTo

**question_id:** `case-fault-dn-memory-065`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ListDictionary.CopyTo(array, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of the source ListDictionary cannot be cast automatically to the type of the destination array.

**Answer**

Expect `InvalidCastException` from `ListDictionary.CopyTo`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.ListDictionary`.

```text
Operation   ListDictionary.CopyTo(array, index)
Arrange     The type of the source ListDictionary cannot be cast automatically to the type of the destination array.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ListDictionary.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.listdictionary.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ListDictionary, CopyTo, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ListDictionary.CopyTo?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-dn-memory-066 --- Builder.Remove

**question_id:** `case-fault-dn-memory-066`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Builder.Remove(item)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The set is read-only.

**Answer**

Expect `NotSupportedException` from `Builder.Remove`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableHashSet.Builder`.

```text
Operation   Builder.Remove(item)
Arrange     The set is read-only.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Builder.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablehashset-1.builder.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Builder, Remove, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Builder.Remove?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-memory-067 --- MemoryExtensions.Sort

**question_id:** `case-fault-dn-memory-067`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryExtensions.Sort(keys, items, comparer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> comparer is null, and one or more elements in keys do not implement the IComparable interface.

**Answer**

Expect `InvalidOperationException` from `MemoryExtensions.Sort`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.MemoryExtensions`.

```text
Operation   MemoryExtensions.Sort(keys, items, comparer)
Arrange     comparer is null, and one or more elements in keys do not implement the IComparable interface.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MemoryExtensions.Sort overloads](https://learn.microsoft.com/en-us/dotnet/api/system.memoryextensions.sort)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryExtensions, Sort, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryExtensions.Sort?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-068 --- Builder.BinarySearch

**question_id:** `case-fault-dn-memory-068`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Builder.BinarySearch(index, count, item, comparer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index and count do not denote a valid range in the List.

**Answer**

Expect `ArgumentException` from `Builder.BinarySearch`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableList.Builder`.

```text
Operation   Builder.BinarySearch(index, count, item, comparer)
Arrange     index and count do not denote a valid range in the List.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Builder.BinarySearch overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablelist-1.builder.binarysearch)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Builder, BinarySearch, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Builder.BinarySearch?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-069 --- NameValueCollection.CopyTo

**question_id:** `case-fault-dn-memory-069`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `NameValueCollection.CopyTo(dest, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The type of the source NameValueCollection cannot be cast automatically to the type of the destination dest.

**Answer**

Expect `InvalidCastException` from `NameValueCollection.CopyTo`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.NameValueCollection`.

```text
Operation   NameValueCollection.CopyTo(dest, index)
Arrange     The type of the source NameValueCollection cannot be cast automatically to the type of the destination dest.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [NameValueCollection.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.specialized.namevaluecollection.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `NameValueCollection, CopyTo, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in NameValueCollection.CopyTo?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-dn-memory-070 --- MemoryExtensions.ToLowerInvariant

**question_id:** `case-fault-dn-memory-070`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryExtensions.ToLowerInvariant(source, destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The source and destination buffers overlap.

**Answer**

Expect `InvalidOperationException` from `MemoryExtensions.ToLowerInvariant`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.MemoryExtensions`.

```text
Operation   MemoryExtensions.ToLowerInvariant(source, destination)
Arrange     The source and destination buffers overlap.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MemoryExtensions.ToLowerInvariant overloads](https://learn.microsoft.com/en-us/dotnet/api/system.memoryextensions.tolowerinvariant)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryExtensions, ToLowerInvariant, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryExtensions.ToLowerInvariant?
- Where would you handle InvalidOperationException if this happened inside a worker?

# TOPIC --- Service and data contracts - failure analysis
**topic_id:** `case-fault-lab-conditional`
**priority:** `Strong`

## case-fault-lab-conditional-001 --- ConstraintCollection.Remove

**question_id:** `case-fault-lab-conditional-001`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ConstraintCollection.Remove(constraint)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The constraint does not belong to the collection.

**Answer**

Expect `ArgumentException` from `ConstraintCollection.Remove`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.ConstraintCollection`.

```text
Operation   ConstraintCollection.Remove(constraint)
Arrange     The constraint does not belong to the collection.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ConstraintCollection.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.constraintcollection.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ConstraintCollection, Remove, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ConstraintCollection.Remove?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-002 --- DataTableReader.GetProviderSpecificValues

**question_id:** `case-fault-lab-conditional-002`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetProviderSpecificValues(values)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An attempt was made to read or access a column in a closed DataTableReader.

**Answer**

Expect `InvalidOperationException` from `DataTableReader.GetProviderSpecificValues`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetProviderSpecificValues(values)
Arrange     An attempt was made to read or access a column in a closed DataTableReader.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetProviderSpecificValues overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getproviderspecificvalues)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetProviderSpecificValues, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetProviderSpecificValues?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-lab-conditional-003 --- DbDataReader.GetInt16

**question_id:** `case-fault-lab-conditional-003`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbDataReader.GetInt16(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified cast is not valid.

**Answer**

Expect `InvalidCastException` from `DbDataReader.GetInt16`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataReader`.

```text
Operation   DbDataReader.GetInt16(ordinal)
Arrange     The specified cast is not valid.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbDataReader.GetInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbdatareader.getint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbDataReader, GetInt16, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbDataReader.GetInt16?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-004 --- IDataRecord.IsDBNull

**question_id:** `case-fault-lab-conditional-004`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IDataRecord.IsDBNull(i)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The index passed was outside the range of 0 through FieldCount.

**Answer**

Expect `IndexOutOfRangeException` from `IDataRecord.IsDBNull`. Derive bounds from the current data and check the last valid position. Do not reuse an index from an earlier snapshot after the collection changes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.IDataRecord`.

```text
Operation   IDataRecord.IsDBNull(i)
Arrange     The index passed was outside the range of 0 through FieldCount.
Observe     IndexOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IDataRecord.IsDBNull overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.idatarecord.isdbnull)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IDataRecord, IsDBNull, IndexOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IDataRecord.IsDBNull?
- Where would you handle IndexOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-005 --- DbCommand.ExecuteDbDataReader

**question_id:** `case-fault-lab-conditional-005`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbCommand.ExecuteDbDataReader(behavior)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An invalid CommandBehavior value.

**Answer**

Expect `ArgumentException` from `DbCommand.ExecuteDbDataReader`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbCommand`.

```text
Operation   DbCommand.ExecuteDbDataReader(behavior)
Arrange     An invalid CommandBehavior value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbCommand.ExecuteDbDataReader overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbcommand.executedbdatareader)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbCommand, ExecuteDbDataReader, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbCommand.ExecuteDbDataReader?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-006 --- DataReaderExtensions.GetValue

**question_id:** `case-fault-lab-conditional-006`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataReaderExtensions.GetValue(reader, name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The name specified is not a valid column name.

**Answer**

Expect `IndexOutOfRangeException` from `DataReaderExtensions.GetValue`. Derive bounds from the current data and check the last valid position. Do not reuse an index from an earlier snapshot after the collection changes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataReaderExtensions`.

```text
Operation   DataReaderExtensions.GetValue(reader, name)
Arrange     The name specified is not a valid column name.
Observe     IndexOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataReaderExtensions.GetValue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datareaderextensions.getvalue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataReaderExtensions, GetValue, IndexOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataReaderExtensions.GetValue?
- Where would you handle IndexOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-007 --- DataTableMapping.GetColumnMappingBySchemaAction

**question_id:** `case-fault-lab-conditional-007`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableMapping.GetColumnMappingBySchemaAction(sourceColumn, mappingAction)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The mappingAction parameter was set to Error, and no mapping was specified.

**Answer**

Expect `InvalidOperationException` from `DataTableMapping.GetColumnMappingBySchemaAction`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DataTableMapping`.

```text
Operation   DataTableMapping.GetColumnMappingBySchemaAction(sourceColumn, mappingAction)
Arrange     The mappingAction parameter was set to Error, and no mapping was specified.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableMapping.GetColumnMappingBySchemaAction overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.datatablemapping.getcolumnmappingbyschemaaction)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableMapping, GetColumnMappingBySchemaAction, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableMapping.GetColumnMappingBySchemaAction?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-lab-conditional-008 --- DataTableExtensions.CopyToDataTable

**question_id:** `case-fault-lab-conditional-008`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableExtensions.CopyToDataTable(source, table, options)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The copied DataRow objects do not fit the schema of the destination DataTable.

**Answer**

Expect `ArgumentException` from `DataTableExtensions.CopyToDataTable`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableExtensions`.

```text
Operation   DataTableExtensions.CopyToDataTable(source, table, options)
Arrange     The copied DataRow objects do not fit the schema of the destination DataTable.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableExtensions.CopyToDataTable overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatableextensions.copytodatatable)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableExtensions, CopyToDataTable, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableExtensions.CopyToDataTable?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-009 --- DataRow.GetParentRow

**question_id:** `case-fault-lab-conditional-009`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRow.GetParentRow(relationName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The row does not belong to the table.

**Answer**

Expect `RowNotInTableException` from `DataRow.GetParentRow`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRow`.

```text
Operation   DataRow.GetParentRow(relationName)
Arrange     The row does not belong to the table.
Observe     RowNotInTableException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRow.GetParentRow overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarow.getparentrow)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRow, GetParentRow, RowNotInTableException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRow.GetParentRow?
- Where would you handle RowNotInTableException if this happened inside a worker?

## case-fault-lab-conditional-010 --- ServiceProviderServiceExtensions.GetRequiredService

**question_id:** `case-fault-lab-conditional-010`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ServiceProviderServiceExtensions.GetRequiredService(provider)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> There is no service of type T.

**Answer**

Expect `InvalidOperationException` from `ServiceProviderServiceExtensions.GetRequiredService`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.DependencyInjection.ServiceProviderServiceExtensions`.

```text
Operation   ServiceProviderServiceExtensions.GetRequiredService(provider)
Arrange     There is no service of type T.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ServiceProviderServiceExtensions.GetRequiredService overloads](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.serviceproviderserviceextensions.getrequiredservice)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ServiceProviderServiceExtensions, GetRequiredService, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ServiceProviderServiceExtensions.GetRequiredService?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-lab-conditional-011 --- DbDataAdapter.Update

**question_id:** `case-fault-lab-conditional-011`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbDataAdapter.Update(dataTable)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An attempt to execute an INSERT, UPDATE, or DELETE statement resulted in zero records affected.

**Answer**

Expect `DBConcurrencyException` from `DbDataAdapter.Update`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataAdapter`.

```text
Operation   DbDataAdapter.Update(dataTable)
Arrange     An attempt to execute an INSERT, UPDATE, or DELETE statement resulted in zero records affected.
Observe     DBConcurrencyException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbDataAdapter.Update overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbdataadapter.update)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbDataAdapter, Update, DBConcurrencyException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbDataAdapter.Update?
- Where would you handle DBConcurrencyException if this happened inside a worker?

## case-fault-lab-conditional-012 --- DataColumnCollection.Remove

**question_id:** `case-fault-lab-conditional-012`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataColumnCollection.Remove(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection does not have a column with the specified name.

**Answer**

Expect `ArgumentException` from `DataColumnCollection.Remove`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataColumnCollection`.

```text
Operation   DataColumnCollection.Remove(name)
Arrange     The collection does not have a column with the specified name.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataColumnCollection.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datacolumncollection.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataColumnCollection, Remove, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataColumnCollection.Remove?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-013 --- DataRowCollection.Add

**question_id:** `case-fault-lab-conditional-013`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRowCollection.Add(values)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Adding the row invalidates a constraint.

**Answer**

Expect `ConstraintException` from `DataRowCollection.Add`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRowCollection`.

```text
Operation   DataRowCollection.Add(values)
Arrange     Adding the row invalidates a constraint.
Observe     ConstraintException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRowCollection.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarowcollection.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRowCollection, Add, ConstraintException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRowCollection.Add?
- Where would you handle ConstraintException if this happened inside a worker?

## case-fault-lab-conditional-014 --- OptionsManager.Get

**question_id:** `case-fault-lab-conditional-014`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `OptionsManager.Get(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The TOptions does not have a public parameterless constructor or TOptions is abstract.

**Answer**

Expect `MissingMethodException` from `OptionsManager.Get`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Options.OptionsManager`.

```text
Operation   OptionsManager.Get(name)
Arrange     The TOptions does not have a public parameterless constructor or TOptions is abstract.
Observe     MissingMethodException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [OptionsManager.Get overloads](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.options.optionsmanager-1.get)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `OptionsManager, Get, MissingMethodException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in OptionsManager.Get?
- Where would you handle MissingMethodException if this happened inside a worker?

## case-fault-lab-conditional-015 --- DataColumnCollection.RemoveAt

**question_id:** `case-fault-lab-conditional-015`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataColumnCollection.RemoveAt(index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection does not have a column at the specified index.

**Answer**

Expect `ArgumentException` from `DataColumnCollection.RemoveAt`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataColumnCollection`.

```text
Operation   DataColumnCollection.RemoveAt(index)
Arrange     The collection does not have a column at the specified index.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataColumnCollection.RemoveAt overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datacolumncollection.removeat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataColumnCollection, RemoveAt, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataColumnCollection.RemoveAt?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-016 --- DataColumnCollection.Add

**question_id:** `case-fault-lab-conditional-016`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataColumnCollection.Add(columnName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection already has a column with the specified name. (The comparison is not case-sensitive.)

**Answer**

Expect `DuplicateNameException` from `DataColumnCollection.Add`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataColumnCollection`.

```text
Operation   DataColumnCollection.Add(columnName)
Arrange     The collection already has a column with the specified name. (The comparison is not case-sensitive.)
Observe     DuplicateNameException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataColumnCollection.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datacolumncollection.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataColumnCollection, Add, DuplicateNameException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataColumnCollection.Add?
- Where would you handle DuplicateNameException if this happened inside a worker?

## case-fault-lab-conditional-017 --- StringSegment.AsSpan

**question_id:** `case-fault-lab-conditional-017`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringSegment.AsSpan(start, length)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> start or length is less than zero, or start + length is greater than Length.

**Answer**

Expect `ArgumentOutOfRangeException` from `StringSegment.AsSpan`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Primitives.StringSegment`.

```text
Operation   StringSegment.AsSpan(start, length)
Arrange     start or length is less than zero, or start + length is greater than Length.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringSegment.AsSpan overloads](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.primitives.stringsegment.asspan)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringSegment, AsSpan, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringSegment.AsSpan?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-018 --- ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService

**question_id:** `case-fault-lab-conditional-018`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService(provider, serviceType, serviceKey)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> There is no service of type serviceType.

**Answer**

Expect `InvalidOperationException` from `ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.DependencyInjection.ServiceProviderKeyedServiceExtensions`.

```text
Operation   ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService(provider, serviceType, serviceKey)
Arrange     There is no service of type serviceType.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService overloads](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.serviceproviderkeyedserviceextensions.getrequiredkeyedservice)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ServiceProviderKeyedServiceExtensions, GetRequiredKeyedService, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-lab-conditional-019 --- DataTableReader.GetDecimal

**question_id:** `case-fault-lab-conditional-019`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetDecimal(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified column does not contain a Decimal value.

**Answer**

Expect `InvalidCastException` from `DataTableReader.GetDecimal`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetDecimal(ordinal)
Arrange     The specified column does not contain a Decimal value.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetDecimal overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getdecimal)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetDecimal, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetDecimal?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-020 --- DataRelationCollection.AddCore

**question_id:** `case-fault-lab-conditional-020`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRelationCollection.AddCore(relation)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection already has a relation with the same name. (The comparison is not case sensitive.)

**Answer**

Expect `DuplicateNameException` from `DataRelationCollection.AddCore`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRelationCollection`.

```text
Operation   DataRelationCollection.AddCore(relation)
Arrange     The collection already has a relation with the same name. (The comparison is not case sensitive.)
Observe     DuplicateNameException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRelationCollection.AddCore overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarelationcollection.addcore)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRelationCollection, AddCore, DuplicateNameException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRelationCollection.AddCore?
- Where would you handle DuplicateNameException if this happened inside a worker?

## case-fault-lab-conditional-021 --- DataTableReader.GetDateTime

**question_id:** `case-fault-lab-conditional-021`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetDateTime(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified column does not contain a DateTime value.

**Answer**

Expect `InvalidCastException` from `DataTableReader.GetDateTime`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetDateTime(ordinal)
Arrange     The specified column does not contain a DateTime value.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetDateTime overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getdatetime)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetDateTime, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetDateTime?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-022 --- DataRelationCollection.Add

**question_id:** `case-fault-lab-conditional-022`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRelationCollection.Add(name, parentColumns, childColumns)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The relation has entered an invalid state since it was created.

**Answer**

Expect `InvalidConstraintException` from `DataRelationCollection.Add`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRelationCollection`.

```text
Operation   DataRelationCollection.Add(name, parentColumns, childColumns)
Arrange     The relation has entered an invalid state since it was created.
Observe     InvalidConstraintException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRelationCollection.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarelationcollection.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRelationCollection, Add, InvalidConstraintException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRelationCollection.Add?
- Where would you handle InvalidConstraintException if this happened inside a worker?

## case-fault-lab-conditional-023 --- DataColumnMappingCollection.RemoveAt

**question_id:** `case-fault-lab-conditional-023`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataColumnMappingCollection.RemoveAt(sourceColumn)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> There is no DataColumnMapping object with the specified source column name.

**Answer**

Expect `IndexOutOfRangeException` from `DataColumnMappingCollection.RemoveAt`. Derive bounds from the current data and check the last valid position. Do not reuse an index from an earlier snapshot after the collection changes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DataColumnMappingCollection`.

```text
Operation   DataColumnMappingCollection.RemoveAt(sourceColumn)
Arrange     There is no DataColumnMapping object with the specified source column name.
Observe     IndexOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataColumnMappingCollection.RemoveAt overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.datacolumnmappingcollection.removeat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataColumnMappingCollection, RemoveAt, IndexOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataColumnMappingCollection.RemoveAt?
- Where would you handle IndexOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-024 --- DbConnectionStringBuilder.Remove

**question_id:** `case-fault-lab-conditional-024`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbConnectionStringBuilder.Remove(keyword)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The DbConnectionStringBuilder is read-only, or the DbConnectionStringBuilder has a fixed size.

**Answer**

Expect `NotSupportedException` from `DbConnectionStringBuilder.Remove`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbConnectionStringBuilder`.

```text
Operation   DbConnectionStringBuilder.Remove(keyword)
Arrange     The DbConnectionStringBuilder is read-only, or the DbConnectionStringBuilder has a fixed size.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbConnectionStringBuilder.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbconnectionstringbuilder.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbConnectionStringBuilder, Remove, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbConnectionStringBuilder.Remove?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-lab-conditional-025 --- DbConnection.GetSchema

**question_id:** `case-fault-lab-conditional-025`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbConnection.GetSchema(collectionName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> collectionName is specified as null.

**Answer**

Expect `ArgumentException` from `DbConnection.GetSchema`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbConnection`.

```text
Operation   DbConnection.GetSchema(collectionName)
Arrange     collectionName is specified as null.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbConnection.GetSchema overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbconnection.getschema)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbConnection, GetSchema, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbConnection.GetSchema?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-026 --- DbDataAdapter.GetBatchedParameter

**question_id:** `case-fault-lab-conditional-026`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbDataAdapter.GetBatchedParameter(commandIdentifier, parameterIndex)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The adapter does not support batches.

**Answer**

Expect `NotSupportedException` from `DbDataAdapter.GetBatchedParameter`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataAdapter`.

```text
Operation   DbDataAdapter.GetBatchedParameter(commandIdentifier, parameterIndex)
Arrange     The adapter does not support batches.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbDataAdapter.GetBatchedParameter overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbdataadapter.getbatchedparameter)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbDataAdapter, GetBatchedParameter, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbDataAdapter.GetBatchedParameter?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-lab-conditional-027 --- StringSegment.Subsegment

**question_id:** `case-fault-lab-conditional-027`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringSegment.Subsegment(offset, length)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> offset or length is less than zero, or offset + length is greater than Length.

**Answer**

Expect `ArgumentOutOfRangeException` from `StringSegment.Subsegment`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Primitives.StringSegment`.

```text
Operation   StringSegment.Subsegment(offset, length)
Arrange     offset or length is less than zero, or offset + length is greater than Length.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringSegment.Subsegment overloads](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.primitives.stringsegment.subsegment)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringSegment, Subsegment, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringSegment.Subsegment?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-028 --- DbDataReader.GetFieldValue

**question_id:** `case-fault-lab-conditional-028`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbDataReader.GetFieldValue(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The value returned by the database doesn't match or cannot be cast to T.

**Answer**

Expect `InvalidCastException` from `DbDataReader.GetFieldValue`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataReader`.

```text
Operation   DbDataReader.GetFieldValue(ordinal)
Arrange     The value returned by the database doesn't match or cannot be cast to T.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbDataReader.GetFieldValue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbdatareader.getfieldvalue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbDataReader, GetFieldValue, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbDataReader.GetFieldValue?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-029 --- DataColumnMappingCollection.Add

**question_id:** `case-fault-lab-conditional-029`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataColumnMappingCollection.Add(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The object passed in was not a DataColumnMapping object.

**Answer**

Expect `InvalidCastException` from `DataColumnMappingCollection.Add`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DataColumnMappingCollection`.

```text
Operation   DataColumnMappingCollection.Add(value)
Arrange     The object passed in was not a DataColumnMapping object.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataColumnMappingCollection.Add overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.datacolumnmappingcollection.add)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataColumnMappingCollection, Add, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataColumnMappingCollection.Add?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-030 --- DataTableReader.GetFloat

**question_id:** `case-fault-lab-conditional-030`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetFloat(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified column does not contain a single-precision floating point number.

**Answer**

Expect `InvalidCastException` from `DataTableReader.GetFloat`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetFloat(ordinal)
Arrange     The specified column does not contain a single-precision floating point number.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetFloat overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getfloat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetFloat, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetFloat?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-031 --- DataRelationCollection.Remove

**question_id:** `case-fault-lab-conditional-031`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRelationCollection.Remove(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The collection does not have a relation with the specified name.

**Answer**

Expect `IndexOutOfRangeException` from `DataRelationCollection.Remove`. Derive bounds from the current data and check the last valid position. Do not reuse an index from an earlier snapshot after the collection changes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRelationCollection`.

```text
Operation   DataRelationCollection.Remove(name)
Arrange     The collection does not have a relation with the specified name.
Observe     IndexOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRelationCollection.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarelationcollection.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRelationCollection, Remove, IndexOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRelationCollection.Remove?
- Where would you handle IndexOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-032 --- DataTableReader.GetInt64

**question_id:** `case-fault-lab-conditional-032`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetInt64(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified column does not contain a 64-bit signed integer value.

**Answer**

Expect `InvalidCastException` from `DataTableReader.GetInt64`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetInt64(ordinal)
Arrange     The specified column does not contain a 64-bit signed integer value.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetInt64 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getint64)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetInt64, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetInt64?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-033 --- UserSecretsConfigurationExtensions.AddUserSecrets

**question_id:** `case-fault-lab-conditional-033`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UserSecretsConfigurationExtensions.AddUserSecrets(configuration, optional, reloadOnChange)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> optional is false and the assembly containing T does not have a valid UserSecretsIdAttribute.

**Answer**

Expect `InvalidOperationException` from `UserSecretsConfigurationExtensions.AddUserSecrets`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Configuration.UserSecretsConfigurationExtensions`.

```text
Operation   UserSecretsConfigurationExtensions.AddUserSecrets(configuration, optional, reloadOnChange)
Arrange     optional is false and the assembly containing T does not have a valid UserSecretsIdAttribute.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UserSecretsConfigurationExtensions.AddUserSecrets overloads](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.usersecretsconfigurationextensions.addusersecrets)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UserSecretsConfigurationExtensions, AddUserSecrets, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UserSecretsConfigurationExtensions.AddUserSecrets?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-lab-conditional-034 --- DataRowCollection.InsertAt

**question_id:** `case-fault-lab-conditional-034`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRowCollection.InsertAt(row, pos)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The pos is less than 0.

**Answer**

Expect `IndexOutOfRangeException` from `DataRowCollection.InsertAt`. Derive bounds from the current data and check the last valid position. Do not reuse an index from an earlier snapshot after the collection changes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRowCollection`.

```text
Operation   DataRowCollection.InsertAt(row, pos)
Arrange     The pos is less than 0.
Observe     IndexOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRowCollection.InsertAt overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarowcollection.insertat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRowCollection, InsertAt, IndexOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRowCollection.InsertAt?
- Where would you handle IndexOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-035 --- DataRowCollection.Contains

**question_id:** `case-fault-lab-conditional-035`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataRowCollection.Contains(keys)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The table does not have a primary key.

**Answer**

Expect `MissingPrimaryKeyException` from `DataRowCollection.Contains`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRowCollection`.

```text
Operation   DataRowCollection.Contains(keys)
Arrange     The table does not have a primary key.
Observe     MissingPrimaryKeyException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataRowCollection.Contains overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datarowcollection.contains)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataRowCollection, Contains, MissingPrimaryKeyException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataRowCollection.Contains?
- Where would you handle MissingPrimaryKeyException if this happened inside a worker?

## case-fault-lab-conditional-036 --- DbDataReader.IsDBNull

**question_id:** `case-fault-lab-conditional-036`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbDataReader.IsDBNull(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The column index is out of range.

**Answer**

Expect `IndexOutOfRangeException` from `DbDataReader.IsDBNull`. Derive bounds from the current data and check the last valid position. Do not reuse an index from an earlier snapshot after the collection changes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataReader`.

```text
Operation   DbDataReader.IsDBNull(ordinal)
Arrange     The column index is out of range.
Observe     IndexOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbDataReader.IsDBNull overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbdatareader.isdbnull)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbDataReader, IsDBNull, IndexOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbDataReader.IsDBNull?
- Where would you handle IndexOutOfRangeException if this happened inside a worker?

## case-fault-lab-conditional-037 --- EnumerableRowCollectionExtensions.Cast

**question_id:** `case-fault-lab-conditional-037`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `EnumerableRowCollectionExtensions.Cast(source)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An element in the sequence cannot be cast to type TResult.

**Answer**

Expect `InvalidCastException` from `EnumerableRowCollectionExtensions.Cast`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.EnumerableRowCollectionExtensions`.

```text
Operation   EnumerableRowCollectionExtensions.Cast(source)
Arrange     An element in the sequence cannot be cast to type TResult.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [EnumerableRowCollectionExtensions.Cast overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.enumerablerowcollectionextensions.cast)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `EnumerableRowCollectionExtensions, Cast, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in EnumerableRowCollectionExtensions.Cast?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-038 --- DataTableReader.GetGuid

**question_id:** `case-fault-lab-conditional-038`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetGuid(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified column does not contain a GUID.

**Answer**

Expect `InvalidCastException` from `DataTableReader.GetGuid`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetGuid(ordinal)
Arrange     The specified column does not contain a GUID.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetGuid overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getguid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetGuid, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetGuid?
- Where would you handle InvalidCastException if this happened inside a worker?

## case-fault-lab-conditional-039 --- DbDataAdapter.FillSchema

**question_id:** `case-fault-lab-conditional-039`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DbDataAdapter.FillSchema(dataSet, schemaType, srcTable)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A source table from which to get the schema could not be found.

**Answer**

Expect `ArgumentException` from `DbDataAdapter.FillSchema`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataAdapter`.

```text
Operation   DbDataAdapter.FillSchema(dataSet, schemaType, srcTable)
Arrange     A source table from which to get the schema could not be found.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DbDataAdapter.FillSchema overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbdataadapter.fillschema)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DbDataAdapter, FillSchema, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DbDataAdapter.FillSchema?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-lab-conditional-040 --- DataTableReader.GetInt16

**question_id:** `case-fault-lab-conditional-040`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DataTableReader.GetInt16(ordinal)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified column does not contain a 16-bit signed integer.

**Answer**

Expect `InvalidCastException` from `DataTableReader.GetInt16`. Inspect the actual runtime type at the producer boundary. Make conversion explicit and test a compatible value separately from an incompatible one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetInt16(ordinal)
Arrange     The specified column does not contain a 16-bit signed integer.
Observe     InvalidCastException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DataTableReader.GetInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetInt16, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetInt16?
- Where would you handle InvalidCastException if this happened inside a worker?

# TOPIC --- Runtime metadata - failure analysis
**topic_id:** `case-fault-dn-runtime`
**priority:** `Strong`

## case-fault-dn-runtime-001 --- AssemblyLoadContext.LoadFromNativeImagePath

**question_id:** `case-fault-dn-runtime-001`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `AssemblyLoadContext.LoadFromNativeImagePath(nativeImagePath, assemblyPath)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The assemblyPath argument is not a valid assembly.

**Answer**

Expect `BadImageFormatException` from `AssemblyLoadContext.LoadFromNativeImagePath`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.LoadFromNativeImagePath(nativeImagePath, assemblyPath)
Arrange     The assemblyPath argument is not a valid assembly.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [AssemblyLoadContext.LoadFromNativeImagePath overloads](https://learn.microsoft.com/en-us/dotnet/api/system.runtime.loader.assemblyloadcontext.loadfromnativeimagepath)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `AssemblyLoadContext, LoadFromNativeImagePath, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in AssemblyLoadContext.LoadFromNativeImagePath?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-002 --- Type.GetTypeFromHandle

**question_id:** `case-fault-dn-runtime-002`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Type.GetTypeFromHandle(handle)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A class initializer is invoked and throws an exception.

**Answer**

Expect `TargetInvocationException` from `Type.GetTypeFromHandle`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Type`.

```text
Operation   Type.GetTypeFromHandle(handle)
Arrange     A class initializer is invoked and throws an exception.
Observe     TargetInvocationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Type.GetTypeFromHandle overloads](https://learn.microsoft.com/en-us/dotnet/api/system.type.gettypefromhandle)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Type, GetTypeFromHandle, TargetInvocationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Type.GetTypeFromHandle?
- Where would you handle TargetInvocationException if this happened inside a worker?

## case-fault-dn-runtime-003 --- Module.ResolveMember

**question_id:** `case-fault-dn-runtime-003`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Module.ResolveMember(metadataToken)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> metadataToken is not a valid token in the scope of the current module.

**Answer**

Expect `ArgumentOutOfRangeException` from `Module.ResolveMember`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Module`.

```text
Operation   Module.ResolveMember(metadataToken)
Arrange     metadataToken is not a valid token in the scope of the current module.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Module.ResolveMember overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.module.resolvemember)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Module, ResolveMember, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Module.ResolveMember?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-runtime-004 --- Assembly.GetSatelliteAssembly

**question_id:** `case-fault-dn-runtime-004`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.GetSatelliteAssembly(culture)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The satellite assembly is not a valid assembly.

**Answer**

Expect `BadImageFormatException` from `Assembly.GetSatelliteAssembly`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.GetSatelliteAssembly(culture)
Arrange     The satellite assembly is not a valid assembly.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Assembly.GetSatelliteAssembly overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.getsatelliteassembly)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Assembly, GetSatelliteAssembly, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Assembly.GetSatelliteAssembly?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-005 --- IReflect.GetMethod

**question_id:** `case-fault-dn-runtime-005`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IReflect.GetMethod(name, bindingAttr)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The object implements multiple methods with the same name.

**Answer**

Expect `AmbiguousMatchException` from `IReflect.GetMethod`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.IReflect`.

```text
Operation   IReflect.GetMethod(name, bindingAttr)
Arrange     The object implements multiple methods with the same name.
Observe     AmbiguousMatchException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IReflect.GetMethod overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.ireflect.getmethod)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IReflect, GetMethod, AmbiguousMatchException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IReflect.GetMethod?
- Where would you handle AmbiguousMatchException if this happened inside a worker?

## case-fault-dn-runtime-006 --- ParameterInfo.GetRealObject

**question_id:** `case-fault-dn-runtime-006`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ParameterInfo.GetRealObject(context)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The parameter's position in the parameter list of its associated member is not valid for that member's type.

**Answer**

Expect `SerializationException` from `ParameterInfo.GetRealObject`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ParameterInfo`.

```text
Operation   ParameterInfo.GetRealObject(context)
Arrange     The parameter's position in the parameter list of its associated member is not valid for that member's type.
Observe     SerializationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ParameterInfo.GetRealObject overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.parameterinfo.getrealobject)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ParameterInfo, GetRealObject, SerializationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ParameterInfo.GetRealObject?
- Where would you handle SerializationException if this happened inside a worker?

## case-fault-dn-runtime-007 --- Assembly.GetType

**question_id:** `case-fault-dn-runtime-007`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.GetType(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> name requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime.

**Answer**

Expect `BadImageFormatException` from `Assembly.GetType`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.GetType(name)
Arrange     name requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Assembly.GetType overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.gettype)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Assembly, GetType, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Assembly.GetType?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-008 --- Binder.BindToField

**question_id:** `case-fault-dn-runtime-008`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Binder.BindToField(bindingAttr, match, value, culture)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> For the default binder, bindingAttr includes SetField, and match contains no fields that can accept value.

**Answer**

Expect `MissingFieldException` from `Binder.BindToField`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Binder`.

```text
Operation   Binder.BindToField(bindingAttr, match, value, culture)
Arrange     For the default binder, bindingAttr includes SetField, and match contains no fields that can accept value.
Observe     MissingFieldException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Binder.BindToField overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.binder.bindtofield)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Binder, BindToField, MissingFieldException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Binder.BindToField?
- Where would you handle MissingFieldException if this happened inside a worker?

## case-fault-dn-runtime-009 --- Assembly.LoadWithPartialName

**question_id:** `case-fault-dn-runtime-009`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.LoadWithPartialName(partialName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The assembly is not a valid assembly for the currently loaded runtime.

**Answer**

Expect `BadImageFormatException` from `Assembly.LoadWithPartialName`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.LoadWithPartialName(partialName)
Arrange     The assembly is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Assembly.LoadWithPartialName overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.loadwithpartialname)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Assembly, LoadWithPartialName, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Assembly.LoadWithPartialName?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-010 --- Module.FindTypes

**question_id:** `case-fault-dn-runtime-010`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Module.FindTypes(filter, filterCriteria)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> One or more classes in a module could not be loaded.

**Answer**

Expect `ReflectionTypeLoadException` from `Module.FindTypes`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Module`.

```text
Operation   Module.FindTypes(filter, filterCriteria)
Arrange     One or more classes in a module could not be loaded.
Observe     ReflectionTypeLoadException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Module.FindTypes overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.module.findtypes)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Module, FindTypes, ReflectionTypeLoadException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Module.FindTypes?
- Where would you handle ReflectionTypeLoadException if this happened inside a worker?

## case-fault-dn-runtime-011 --- GC.GetGeneration

**question_id:** `case-fault-dn-runtime-011`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GC.GetGeneration(wo)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Garbage collection has already been performed on wo.

**Answer**

Expect `ArgumentException` from `GC.GetGeneration`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.GC`.

```text
Operation   GC.GetGeneration(wo)
Arrange     Garbage collection has already been performed on wo.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GC.GetGeneration overloads](https://learn.microsoft.com/en-us/dotnet/api/system.gc.getgeneration)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GC, GetGeneration, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GC.GetGeneration?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-012 --- CustomAttributeExtensions.IsDefined

**question_id:** `case-fault-dn-runtime-012`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CustomAttributeExtensions.IsDefined(element, attributeType)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> attributeType is not derived from Attribute.

**Answer**

Expect `ArgumentException` from `CustomAttributeExtensions.IsDefined`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.CustomAttributeExtensions`.

```text
Operation   CustomAttributeExtensions.IsDefined(element, attributeType)
Arrange     attributeType is not derived from Attribute.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CustomAttributeExtensions.IsDefined overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.customattributeextensions.isdefined)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CustomAttributeExtensions, IsDefined, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CustomAttributeExtensions.IsDefined?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-013 --- Assembly.UnsafeLoadFrom

**question_id:** `case-fault-dn-runtime-013`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.UnsafeLoadFrom(assemblyFile)` (parameter names shown). The API reference lists `PathTooLongException` for the condition below. Predict what a test running on Linux actually observes, and describe a control test that keeps the assertion portable.

> The assembly name exceeds the system-defined maximum length.

**Answer**

Do not hard-code `PathTooLongException`. On .NET 10 under Linux, a 5,000-character file name passed to `Assembly.UnsafeLoadFrom` surfaces as `FileLoadException` (observed): the loader wraps the OS failure instead of pre-validating length. The documented `PathTooLongException` comes from Windows-era path validation; on Windows, modern .NET also accepts paths beyond 260 characters when the OS long-path setting is enabled, so the limit itself is environment-dependent. Treat "path too long" as one cause of a load failure and assert on the broader `IOException` family (`FileLoadException` and `PathTooLongException` both derive from it) unless the test is pinned to one OS.

**Real-world example** — a plugin loader that reports a clear error for any unloadable file.

```csharp
var path = Path.Combine(Path.GetTempPath(), new string('a', 5000) + ".dll");
var ex = Record.Exception(() => Assembly.UnsafeLoadFrom(path));
Assert.IsAssignableFrom<IOException>(ex); // FileLoadException on Linux, .NET 10
```

Control: load a real assembly from a short path in the same directory and assert success. In production prefer `AssemblyLoadContext` for plugins, because `UnsafeLoadFrom` only exists to bypass .NET Framework sandbox checks and offers no isolation or unloading.

**Official documentation**

- [Assembly.UnsafeLoadFrom](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.unsafeloadfrom)
- [Managed assembly loading algorithm](https://learn.microsoft.com/en-us/dotnet/core/dependency-loading/loading-managed)

**Keywords:** `Assembly.UnsafeLoadFrom, FileLoadException, PathTooLongException, plugin loading, cross-platform`

**Follow-ups:**

- Why would `AssemblyLoadContext` be a better choice than `UnsafeLoadFrom` for a plugin host on .NET 10?
- How would you report a plugin that fails to load without stopping the host?

## case-fault-dn-runtime-014 --- Pointer.Box

**question_id:** `case-fault-dn-runtime-014`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Pointer.Box(ptr, type)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> type is not a pointer.

**Answer**

Expect `ArgumentException` from `Pointer.Box`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Pointer`.

```text
Operation   Pointer.Box(ptr, type)
Arrange     type is not a pointer.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Pointer.Box overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.pointer.box)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Pointer, Box, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Pointer.Box?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-015 --- Process.GetProcessById

**question_id:** `case-fault-dn-runtime-015`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Process.GetProcessById(processId)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The process specified by the processId parameter is not running. The identifier might be expired.

**Answer**

Expect `ArgumentException` from `Process.GetProcessById`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.Process`.

```text
Operation   Process.GetProcessById(processId)
Arrange     The process specified by the processId parameter is not running. The identifier might be expired.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Process.GetProcessById overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.process.getprocessbyid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Process, GetProcessById, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Process.GetProcessById?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-016 --- AssemblyLoadContext.LoadFromStream

**question_id:** `case-fault-dn-runtime-016`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `AssemblyLoadContext.LoadFromStream(assembly)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> assembly is not a valid assembly.

**Answer**

Expect `BadImageFormatException` from `AssemblyLoadContext.LoadFromStream`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.LoadFromStream(assembly)
Arrange     assembly is not a valid assembly.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [AssemblyLoadContext.LoadFromStream overloads](https://learn.microsoft.com/en-us/dotnet/api/system.runtime.loader.assemblyloadcontext.loadfromstream)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `AssemblyLoadContext, LoadFromStream, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in AssemblyLoadContext.LoadFromStream?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-017 --- CounterSet.CreateCounterSetInstance

**question_id:** `case-fault-dn-runtime-017`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CounterSet.CreateCounterSetInstance(instanceName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> You must add counters to the counter set before creating an instance of the counter set.

**Answer**

Expect `InvalidOperationException` from `CounterSet.CreateCounterSetInstance`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.PerformanceData.CounterSet`.

```text
Operation   CounterSet.CreateCounterSetInstance(instanceName)
Arrange     You must add counters to the counter set before creating an instance of the counter set.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CounterSet.CreateCounterSetInstance overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.performancedata.counterset.createcountersetinstance)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CounterSet, CreateCounterSetInstance, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CounterSet.CreateCounterSetInstance?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-runtime-018 --- Type.GetTypeArray

**question_id:** `case-fault-dn-runtime-018`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Type.GetTypeArray(args)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The class initializers are invoked and at least one throws an exception.

**Answer**

Expect `TargetInvocationException` from `Type.GetTypeArray`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Type`.

```text
Operation   Type.GetTypeArray(args)
Arrange     The class initializers are invoked and at least one throws an exception.
Observe     TargetInvocationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Type.GetTypeArray overloads](https://learn.microsoft.com/en-us/dotnet/api/system.type.gettypearray)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Type, GetTypeArray, TargetInvocationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Type.GetTypeArray?
- Where would you handle TargetInvocationException if this happened inside a worker?

## case-fault-dn-runtime-019 --- Assembly.Load

**question_id:** `case-fault-dn-runtime-019`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.Load(assemblyString)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> assemblyString is not a valid assembly for the currently loaded runtime.

**Answer**

Expect `BadImageFormatException` from `Assembly.Load`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.Load(assemblyString)
Arrange     assemblyString is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Assembly.Load overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.load)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Assembly, Load, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Assembly.Load?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-020 --- Assembly.GetModule

**question_id:** `case-fault-dn-runtime-020`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.GetModule(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> name is not a valid assembly.

**Answer**

Expect `BadImageFormatException` from `Assembly.GetModule`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.GetModule(name)
Arrange     name is not a valid assembly.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Assembly.GetModule overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.getmodule)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Assembly, GetModule, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Assembly.GetModule?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-021 --- ICustomAttributeProvider.GetCustomAttributes

**question_id:** `case-fault-dn-runtime-021`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ICustomAttributeProvider.GetCustomAttributes(attributeType, inherit)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The custom attribute type cannot be loaded.

**Answer**

Expect `TypeLoadException` from `ICustomAttributeProvider.GetCustomAttributes`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ICustomAttributeProvider`.

```text
Operation   ICustomAttributeProvider.GetCustomAttributes(attributeType, inherit)
Arrange     The custom attribute type cannot be loaded.
Observe     TypeLoadException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ICustomAttributeProvider.GetCustomAttributes overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.icustomattributeprovider.getcustomattributes)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ICustomAttributeProvider, GetCustomAttributes, TypeLoadException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ICustomAttributeProvider.GetCustomAttributes?
- Where would you handle TypeLoadException if this happened inside a worker?

## case-fault-dn-runtime-022 --- Assembly.CreateInstance

**question_id:** `case-fault-dn-runtime-022`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Assembly.CreateInstance(typeName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> typeName requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime.

**Answer**

Expect `BadImageFormatException` from `Assembly.CreateInstance`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.CreateInstance(typeName)
Arrange     typeName requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Assembly.CreateInstance overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assembly.createinstance)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Assembly, CreateInstance, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Assembly.CreateInstance?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-023 --- AssemblyLoadContext.LoadUnmanagedDllFromPath

**question_id:** `case-fault-dn-runtime-023`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `AssemblyLoadContext.LoadUnmanagedDllFromPath(unmanagedDllPath)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The library is not valid.

**Answer**

Expect `BadImageFormatException` from `AssemblyLoadContext.LoadUnmanagedDllFromPath`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.LoadUnmanagedDllFromPath(unmanagedDllPath)
Arrange     The library is not valid.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [AssemblyLoadContext.LoadUnmanagedDllFromPath overloads](https://learn.microsoft.com/en-us/dotnet/api/system.runtime.loader.assemblyloadcontext.loadunmanageddllfrompath)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `AssemblyLoadContext, LoadUnmanagedDllFromPath, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in AssemblyLoadContext.LoadUnmanagedDllFromPath?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-024 --- AssemblyName.GetAssemblyName

**question_id:** `case-fault-dn-runtime-024`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `AssemblyName.GetAssemblyName(assemblyFile)` (parameter names shown). The API reference lists `FileLoadException` for the condition below. Is the condition meaningful on .NET 10? Explain, and describe the failure cases a test should cover instead.

> An assembly or module was loaded twice with two different sets of evidence.

**Answer**

No. "Evidence" belongs to .NET Framework Code Access Security, which .NET Core and .NET 5+ do not implement, so a test cannot construct two evidence sets. `GetAssemblyName` also only reads metadata; it does not load the assembly into the current context. On .NET 10 the realistic failures are `FileNotFoundException` for a missing file, `BadImageFormatException` for a file that is not a managed assembly (a text file gives "Image is too small", observed), and `ArgumentException` for an empty path. Use it in plugin scanners to read name and version before deciding whether to load.

**Real-world example** — a plugin scanner that skips files that are not assemblies.

```csharp
var junk = Path.GetTempFileName();
File.WriteAllText(junk, "not a dll");
Assert.Throws<BadImageFormatException>(() => AssemblyName.GetAssemblyName(junk));

var self = AssemblyName.GetAssemblyName(typeof(object).Assembly.Location);
Assert.Equal("System.Private.CoreLib", self.Name);
```

Log the file name and the exception type, skip the file, and continue scanning the remaining candidates.

**Official documentation**

- [AssemblyName.GetAssemblyName](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.assemblyname.getassemblyname)
- [.NET Framework technologies unavailable on .NET](https://learn.microsoft.com/en-us/dotnet/core/porting/net-framework-tech-unavailable)

**Keywords:** `AssemblyName, GetAssemblyName, BadImageFormatException, Code Access Security, plugin scanning`

**Follow-ups:**

- Why read the assembly name before loading a plugin, and what would you compare?
- How does `AssemblyLoadContext` isolation change version-conflict handling compared with .NET Framework?

## case-fault-dn-runtime-025 --- AssemblyLoadContext.GetAssemblyName

**question_id:** `case-fault-dn-runtime-025`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `AssemblyLoadContext.GetAssemblyName(assemblyPath)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The assembly is not a valid assembly.

**Answer**

Expect `BadImageFormatException` from `AssemblyLoadContext.GetAssemblyName`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.GetAssemblyName(assemblyPath)
Arrange     The assembly is not a valid assembly.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [AssemblyLoadContext.GetAssemblyName overloads](https://learn.microsoft.com/en-us/dotnet/api/system.runtime.loader.assemblyloadcontext.getassemblyname)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `AssemblyLoadContext, GetAssemblyName, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in AssemblyLoadContext.GetAssemblyName?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-026 --- FieldInfo.SetValueDirect

**question_id:** `case-fault-dn-runtime-026`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `FieldInfo.SetValueDirect(obj, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The caller requires the Common Language Specification (CLS) alternative, but called this method instead.

**Answer**

Expect `NotSupportedException` from `FieldInfo.SetValueDirect`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.FieldInfo`.

```text
Operation   FieldInfo.SetValueDirect(obj, value)
Arrange     The caller requires the Common Language Specification (CLS) alternative, but called this method instead.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [FieldInfo.SetValueDirect overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.fieldinfo.setvaluedirect)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `FieldInfo, SetValueDirect, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in FieldInfo.SetValueDirect?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-runtime-027 --- RuntimeReflectionExtensions.GetMethodInfo

**question_id:** `case-fault-dn-runtime-027`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `RuntimeReflectionExtensions.GetMethodInfo(del)` (parameter names shown). The API reference lists `MemberAccessException` for the condition below. Predict what the test observes on .NET 10 and explain what the documented case was about.

> The caller does not have access to the method represented by the delegate (for example, if the method is private).

**Answer**

No exception. On .NET 10, calling `GetMethodInfo()` on a delegate that targets a private static method returns its `MethodInfo` normally (observed). Reflection metadata access is not restricted by C# accessibility in .NET Core: the `MemberAccessException` entry dates from partial-trust and Code Access Security in .NET Framework, which .NET Core does not implement. Accessibility is a compile-time rule, not a security boundary, so never rely on `private` to hide a method from code running in the same process.

**Real-world example** — a diagnostics helper that logs which handler a delegate points at.

```csharp
static class Handlers { static int Hidden() => 1; public static Func<int> Expose() => Hidden; }

var info = Handlers.Expose().GetMethodInfo();
Assert.Equal("Hidden", info.Name);   // observed on .NET 10
Assert.True(info.IsPrivate);
```

Control: build the delegate from a public method and assert the same shape. If a value must stay secret, keep it out of the process (for example in a key vault) rather than in a private member.

**Official documentation**

- [RuntimeReflectionExtensions.GetMethodInfo](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.runtimereflectionextensions.getmethodinfo)
- [Reflection in .NET](https://learn.microsoft.com/en-us/dotnet/fundamentals/reflection/overview)

**Keywords:** `GetMethodInfo, MemberAccessException, reflection, Code Access Security, private members`

**Follow-ups:**

- Why is `private` not a security boundary inside one .NET process?
- Which .NET Framework security features were removed in .NET Core, and how does that change old exception documentation?

## case-fault-dn-runtime-028 --- GC.RegisterNoGCRegionCallback

**question_id:** `case-fault-dn-runtime-028`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GC.RegisterNoGCRegionCallback(totalSize, callback)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> totalSize is less than or equal to 0.

**Answer**

Expect `ArgumentOutOfRangeException` from `GC.RegisterNoGCRegionCallback`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.GC`.

```text
Operation   GC.RegisterNoGCRegionCallback(totalSize, callback)
Arrange     totalSize is less than or equal to 0.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GC.RegisterNoGCRegionCallback overloads](https://learn.microsoft.com/en-us/dotnet/api/system.gc.registernogcregioncallback)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GC, RegisterNoGCRegionCallback, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GC.RegisterNoGCRegionCallback?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-runtime-029 --- MethodInvoker.Invoke

**question_id:** `case-fault-dn-runtime-029`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MethodInvoker.Invoke(obj)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The calling convention or signature is not supported.

**Answer**

Expect `NotSupportedException` from `MethodInvoker.Invoke`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.MethodInvoker`.

```text
Operation   MethodInvoker.Invoke(obj)
Arrange     The calling convention or signature is not supported.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [MethodInvoker.Invoke overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.methodinvoker.invoke)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MethodInvoker, Invoke, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MethodInvoker.Invoke?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-runtime-030 --- TypeDelegator.GetMemberWithSameMetadataDefinitionAs

**question_id:** `case-fault-dn-runtime-030`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TypeDelegator.GetMemberWithSameMetadataDefinitionAs(member)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> member does not match a member on the current Type.

**Answer**

Expect `ArgumentException` from `TypeDelegator.GetMemberWithSameMetadataDefinitionAs`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.TypeDelegator`.

```text
Operation   TypeDelegator.GetMemberWithSameMetadataDefinitionAs(member)
Arrange     member does not match a member on the current Type.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TypeDelegator.GetMemberWithSameMetadataDefinitionAs overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.typedelegator.getmemberwithsamemetadatadefinitionas)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TypeDelegator, GetMemberWithSameMetadataDefinitionAs, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TypeDelegator.GetMemberWithSameMetadataDefinitionAs?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-031 --- IReflect.GetProperty

**question_id:** `case-fault-dn-runtime-031`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IReflect.GetProperty(name, bindingAttr)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The object implements multiple fields with the same name.

**Answer**

Expect `AmbiguousMatchException` from `IReflect.GetProperty`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.IReflect`.

```text
Operation   IReflect.GetProperty(name, bindingAttr)
Arrange     The object implements multiple fields with the same name.
Observe     AmbiguousMatchException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IReflect.GetProperty overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.ireflect.getproperty)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IReflect, GetProperty, AmbiguousMatchException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IReflect.GetProperty?
- Where would you handle AmbiguousMatchException if this happened inside a worker?

## case-fault-dn-runtime-032 --- ParameterInfo.IsDefined

**question_id:** `case-fault-dn-runtime-032`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ParameterInfo.IsDefined(attributeType, inherit)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> attributeType is not a Type object supplied by the common language runtime.

**Answer**

Expect `ArgumentException` from `ParameterInfo.IsDefined`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ParameterInfo`.

```text
Operation   ParameterInfo.IsDefined(attributeType, inherit)
Arrange     attributeType is not a Type object supplied by the common language runtime.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ParameterInfo.IsDefined overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.parameterinfo.isdefined)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ParameterInfo, IsDefined, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ParameterInfo.IsDefined?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-033 --- Process.Start

**question_id:** `case-fault-dn-runtime-033`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Process.Start(fileName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The PATH environment variable has a string containing quotes.

**Answer**

Expect `FileNotFoundException` from `Process.Start`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.Process`.

```text
Operation   Process.Start(fileName)
Arrange     The PATH environment variable has a string containing quotes.
Observe     FileNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Process.Start overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.process.start)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Process, Start, FileNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Process.Start?
- Where would you handle FileNotFoundException if this happened inside a worker?

## case-fault-dn-runtime-034 --- TraceSource.TraceData

**question_id:** `case-fault-dn-runtime-034`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TraceSource.TraceData(eventType, id, data)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An attempt was made to trace an event during finalization.

**Answer**

Expect `ObjectDisposedException` from `TraceSource.TraceData`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.TraceSource`.

```text
Operation   TraceSource.TraceData(eventType, id, data)
Arrange     An attempt was made to trace an event during finalization.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TraceSource.TraceData overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.tracesource.tracedata)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TraceSource, TraceData, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TraceSource.TraceData?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-runtime-035 --- GC.RegisterForFullGCNotification

**question_id:** `case-fault-dn-runtime-035`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GC.RegisterForFullGCNotification(maxGenerationThreshold, largeObjectHeapThreshold)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> maxGenerationThreshold or largeObjectHeapThreshold is not between 1 and 99.

**Answer**

Expect `ArgumentOutOfRangeException` from `GC.RegisterForFullGCNotification`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.GC`.

```text
Operation   GC.RegisterForFullGCNotification(maxGenerationThreshold, largeObjectHeapThreshold)
Arrange     maxGenerationThreshold or largeObjectHeapThreshold is not between 1 and 99.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GC.RegisterForFullGCNotification overloads](https://learn.microsoft.com/en-us/dotnet/api/system.gc.registerforfullgcnotification)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GC, RegisterForFullGCNotification, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GC.RegisterForFullGCNotification?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-runtime-036 --- FileVersionInfo.GetVersionInfo

**question_id:** `case-fault-dn-runtime-036`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `FileVersionInfo.GetVersionInfo(fileName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The file specified cannot be found.

**Answer**

Expect `FileNotFoundException` from `FileVersionInfo.GetVersionInfo`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.FileVersionInfo`.

```text
Operation   FileVersionInfo.GetVersionInfo(fileName)
Arrange     The file specified cannot be found.
Observe     FileNotFoundException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [FileVersionInfo.GetVersionInfo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.fileversioninfo.getversioninfo)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `FileVersionInfo, GetVersionInfo, FileNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in FileVersionInfo.GetVersionInfo?
- Where would you handle FileNotFoundException if this happened inside a worker?

## case-fault-dn-runtime-037 --- ActivityContext.Parse

**question_id:** `case-fault-dn-runtime-037`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ActivityContext.Parse(traceParent, traceState)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The trace parent is invalid.

**Answer**

Expect `ArgumentException` from `ActivityContext.Parse`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.ActivityContext`.

```text
Operation   ActivityContext.Parse(traceParent, traceState)
Arrange     The trace parent is invalid.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ActivityContext.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.activitycontext.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ActivityContext, Parse, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ActivityContext.Parse?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-038 --- Type.GetType

**question_id:** `case-fault-dn-runtime-038`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Type.GetType(typeName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The assembly is not valid for the currently loaded runtime.

**Answer**

Expect `BadImageFormatException` from `Type.GetType`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Type`.

```text
Operation   Type.GetType(typeName)
Arrange     The assembly is not valid for the currently loaded runtime.
Observe     BadImageFormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Type.GetType overloads](https://learn.microsoft.com/en-us/dotnet/api/system.type.gettype)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Type, GetType, BadImageFormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Type.GetType?
- Where would you handle BadImageFormatException if this happened inside a worker?

## case-fault-dn-runtime-039 --- ConstructorInvoker.Invoke

**question_id:** `case-fault-dn-runtime-039`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `ConstructorInvoker.Invoke(arguments)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The arguments do not match the signature of the invoked constructor.

**Answer**

Expect `ArgumentException` from `ConstructorInvoker.Invoke`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ConstructorInvoker`.

```text
Operation   ConstructorInvoker.Invoke(arguments)
Arrange     The arguments do not match the signature of the invoked constructor.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [ConstructorInvoker.Invoke overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.constructorinvoker.invoke)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ConstructorInvoker, Invoke, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ConstructorInvoker.Invoke?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-runtime-040 --- TagList.CopyTo

**question_id:** `case-fault-dn-runtime-040`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TagList.CopyTo(tags)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The number of elements in the source TagList is greater than the number of elements that the destination span.

**Answer**

Expect `ArgumentException` from `TagList.CopyTo`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.TagList`.

```text
Operation   TagList.CopyTo(tags)
Arrange     The number of elements in the source TagList is greater than the number of elements that the destination span.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TagList.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.taglist.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TagList, CopyTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TagList.CopyTo?
- Where would you handle ArgumentException if this happened inside a worker?

# TOPIC --- Text, dates and structured data - failure analysis
**topic_id:** `case-fault-dn-text`
**priority:** `Strong`

## case-fault-dn-text-001 --- JsonElement.Parse

**question_id:** `case-fault-dn-text-001`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonElement.Parse(json, options)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> options contains unsupported options.

**Answer**

Expect `ArgumentException` from `JsonElement.Parse`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonElement`.

```text
Operation   JsonElement.Parse(json, options)
Arrange     options contains unsupported options.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonElement.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonElement, Parse, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonElement.Parse?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-002 --- TimeZoneInfo.IsDaylightSavingTime

**question_id:** `case-fault-dn-text-002`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TimeZoneInfo.IsDaylightSavingTime(dateTime)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The Kind property of the dateTime value is Local and dateTime is an invalid time.

**Answer**

Expect `ArgumentException` from `TimeZoneInfo.IsDaylightSavingTime`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeZoneInfo`.

```text
Operation   TimeZoneInfo.IsDaylightSavingTime(dateTime)
Arrange     The Kind property of the dateTime value is Local and dateTime is an invalid time.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TimeZoneInfo.IsDaylightSavingTime overloads](https://learn.microsoft.com/en-us/dotnet/api/system.timezoneinfo.isdaylightsavingtime)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TimeZoneInfo, IsDaylightSavingTime, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TimeZoneInfo.IsDaylightSavingTime?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-003 --- String.Format

**question_id:** `case-fault-dn-text-003`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `String.Format(provider, format, arg0, arg1, arg2)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The index of a format item is greater than or equal to the number of supplied arguments.

**Answer**

Expect `FormatException` from `String.Format`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.Format(provider, format, arg0, arg1, arg2)
Arrange     The index of a format item is greater than or equal to the number of supplied arguments.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [String.Format overloads](https://learn.microsoft.com/en-us/dotnet/api/system.string.format)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `String, Format, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in String.Format?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-text-004 --- GregorianCalendar.ToFourDigitYear

**question_id:** `case-fault-dn-text-004`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GregorianCalendar.ToFourDigitYear(year)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year is outside the range supported by the calendar.

**Answer**

Expect `ArgumentOutOfRangeException` from `GregorianCalendar.ToFourDigitYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.GregorianCalendar`.

```text
Operation   GregorianCalendar.ToFourDigitYear(year)
Arrange     year is outside the range supported by the calendar.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GregorianCalendar.ToFourDigitYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.gregoriancalendar.tofourdigityear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GregorianCalendar, ToFourDigitYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GregorianCalendar.ToFourDigitYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-005 --- XNodeDocumentOrderComparer.Compare

**question_id:** `case-fault-dn-text-005`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XNodeDocumentOrderComparer.Compare(x, y)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The two nodes do not share a common ancestor.

**Answer**

Expect `InvalidOperationException` from `XNodeDocumentOrderComparer.Compare`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.Linq.XNodeDocumentOrderComparer`.

```text
Operation   XNodeDocumentOrderComparer.Compare(x, y)
Arrange     The two nodes do not share a common ancestor.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XNodeDocumentOrderComparer.Compare overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.linq.xnodedocumentordercomparer.compare)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XNodeDocumentOrderComparer, Compare, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XNodeDocumentOrderComparer.Compare?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-006 --- TimeSpan.FromHours

**question_id:** `case-fault-dn-text-006`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TimeSpan.FromHours(hours)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The parameters specify a TimeSpan value less than MinValue or greater than MaxValue

**Answer**

Expect `ArgumentOutOfRangeException` from `TimeSpan.FromHours`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeSpan`.

```text
Operation   TimeSpan.FromHours(hours)
Arrange     The parameters specify a TimeSpan value less than MinValue or greater than MaxValue
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TimeSpan.FromHours overloads](https://learn.microsoft.com/en-us/dotnet/api/system.timespan.fromhours)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TimeSpan, FromHours, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TimeSpan.FromHours?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-007 --- EncoderReplacementFallbackBuffer.Fallback

**question_id:** `case-fault-dn-text-007`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `EncoderReplacementFallbackBuffer.Fallback(charUnknown, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This method is called again before the GetNextChar method has read all the characters in the replacement fallback buffer.

**Answer**

Expect `ArgumentException` from `EncoderReplacementFallbackBuffer.Fallback`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.EncoderReplacementFallbackBuffer`.

```text
Operation   EncoderReplacementFallbackBuffer.Fallback(charUnknown, index)
Arrange     This method is called again before the GetNextChar method has read all the characters in the replacement fallback buffer.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [EncoderReplacementFallbackBuffer.Fallback overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoderreplacementfallbackbuffer.fallback)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `EncoderReplacementFallbackBuffer, Fallback, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in EncoderReplacementFallbackBuffer.Fallback?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-008 --- JsonElement.TryParseValue

**question_id:** `case-fault-dn-text-008`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonElement.TryParseValue(reader, element)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A value could not be read from the reader.

**Answer**

Expect `JsonException` from `JsonElement.TryParseValue`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonElement`.

```text
Operation   JsonElement.TryParseValue(reader, element)
Arrange     A value could not be read from the reader.
Observe     JsonException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonElement.TryParseValue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement.tryparsevalue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonElement, TryParseValue, JsonException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonElement.TryParseValue?
- Where would you handle JsonException if this happened inside a worker?

## case-fault-dn-text-009 --- RegexRunner.Scan

**question_id:** `case-fault-dn-text-009`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `RegexRunner.Scan(text)` (parameter names shown). The API reference lists `NotSupportedException` for the condition below. Can the test reach that condition on .NET 10? Explain what it observes instead and what a modern replacement looks like.

> ReadOnlySpan-based Regex methods are not supported from Regex-derived types generated by CompileToAssembly.

**Answer**

Not on .NET 10. The condition needs a `Regex`-derived type produced by `Regex.CompileToAssembly`, and that method itself throws `PlatformNotSupportedException` on .NET Core and .NET 5+ ("This platform does not support writing compiled regular expressions to an assembly", observed on .NET 10). Only assemblies compiled earlier on .NET Framework could carry such a type. The supported way to get ahead-of-time regex code is the `[GeneratedRegex]` source generator, whose generated runner supports the span-based APIs such as `IsMatch(ReadOnlySpan<char>)` and `EnumerateMatches`.

**Real-world example** — replacing a precompiled .NET Framework regex assembly during a migration.

```csharp
partial class Validators
{
    [GeneratedRegex(@"^[A-Z]{3}-\d{4}$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    public static partial Regex OrderCode();
}

Assert.True(Validators.OrderCode().IsMatch("ABC-1234".AsSpan()));
Assert.Throws<PlatformNotSupportedException>(() =>
    Regex.CompileToAssembly([], new AssemblyName("Legacy")));
```

Control: run the same pattern through `new Regex(pattern)` and confirm identical matches before deleting the legacy assembly.

**Official documentation**

- [RegexRunner.Scan](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regexrunner.scan)
- [.NET regular expression source generators](https://learn.microsoft.com/en-us/dotnet/standard/base-types/regular-expression-source-generators)

**Keywords:** `RegexRunner, CompileToAssembly, GeneratedRegex, PlatformNotSupportedException, source generator`

**Follow-ups:**

- What are the trade-offs between `RegexOptions.Compiled` and `[GeneratedRegex]`?
- How would you detect at build time that a project still references a precompiled .NET Framework regex assembly?

## case-fault-dn-text-010 --- HebrewCalendar.IsLeapMonth

**question_id:** `case-fault-dn-text-010`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HebrewCalendar.IsLeapMonth(year, month, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year, month, or era is outside the range supported by this calendar.

**Answer**

Expect `ArgumentOutOfRangeException` from `HebrewCalendar.IsLeapMonth`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.IsLeapMonth(year, month, era)
Arrange     year, month, or era is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HebrewCalendar.IsLeapMonth overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.hebrewcalendar.isleapmonth)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HebrewCalendar, IsLeapMonth, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HebrewCalendar.IsLeapMonth?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-011 --- XmlConvert.ToDecimal

**question_id:** `case-fault-dn-text-011`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlConvert.ToDecimal(s)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> s represents a number less than MinValue or greater than MaxValue.

**Answer**

Expect `OverflowException` from `XmlConvert.ToDecimal`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlConvert`.

```text
Operation   XmlConvert.ToDecimal(s)
Arrange     s represents a number less than MinValue or greater than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlConvert.ToDecimal overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlconvert.todecimal)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlConvert, ToDecimal, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlConvert.ToDecimal?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-dn-text-012 --- DateTime.FromFileTime

**question_id:** `case-fault-dn-text-012`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DateTime.FromFileTime(fileTime)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> fileTime is less than 0 or represents a time greater than MaxValue.

**Answer**

Expect `ArgumentOutOfRangeException` from `DateTime.FromFileTime`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.DateTime`.

```text
Operation   DateTime.FromFileTime(fileTime)
Arrange     fileTime is less than 0 or represents a time greater than MaxValue.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DateTime.FromFileTime overloads](https://learn.microsoft.com/en-us/dotnet/api/system.datetime.fromfiletime)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DateTime, FromFileTime, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DateTime.FromFileTime?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-013 --- Utf8JsonWriter.WriteStringValue

**question_id:** `case-fault-dn-text-013`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Utf8JsonWriter.WriteStringValue(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Validation is enabled, and the write operation would produce invalid JSON.

**Answer**

Expect `InvalidOperationException` from `Utf8JsonWriter.WriteStringValue`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonWriter`.

```text
Operation   Utf8JsonWriter.WriteStringValue(value)
Arrange     Validation is enabled, and the write operation would produce invalid JSON.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Utf8JsonWriter.WriteStringValue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.utf8jsonwriter.writestringvalue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Utf8JsonWriter, WriteStringValue, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Utf8JsonWriter.WriteStringValue?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-014 --- UmAlQuraCalendar.GetDaysInYear

**question_id:** `case-fault-dn-text-014`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UmAlQuraCalendar.GetDaysInYear(year, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year or era is outside the range supported by the UmAlQuraCalendar class.

**Answer**

Expect `ArgumentOutOfRangeException` from `UmAlQuraCalendar.GetDaysInYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.UmAlQuraCalendar`.

```text
Operation   UmAlQuraCalendar.GetDaysInYear(year, era)
Arrange     year or era is outside the range supported by the UmAlQuraCalendar class.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UmAlQuraCalendar.GetDaysInYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.umalquracalendar.getdaysinyear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UmAlQuraCalendar, GetDaysInYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UmAlQuraCalendar.GetDaysInYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-015 --- XmlTextWriter.WriteEntityRef

**question_id:** `case-fault-dn-text-015`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlTextWriter.WriteEntityRef(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The text would result in a non-well formed XML document or name is either null or String.Empty.

**Answer**

Expect `ArgumentException` from `XmlTextWriter.WriteEntityRef`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlTextWriter`.

```text
Operation   XmlTextWriter.WriteEntityRef(name)
Arrange     The text would result in a non-well formed XML document or name is either null or String.Empty.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlTextWriter.WriteEntityRef overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmltextwriter.writeentityref)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlTextWriter, WriteEntityRef, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlTextWriter.WriteEntityRef?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-016 --- XPathNavigator.CreateAttribute

**question_id:** `case-fault-dn-text-016`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XPathNavigator.CreateAttribute(prefix, localName, namespaceURI, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The XPathNavigator does not support editing.

**Answer**

Expect `NotSupportedException` from `XPathNavigator.CreateAttribute`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XPath.XPathNavigator`.

```text
Operation   XPathNavigator.CreateAttribute(prefix, localName, namespaceURI, value)
Arrange     The XPathNavigator does not support editing.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XPathNavigator.CreateAttribute overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xpath.xpathnavigator.createattribute)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XPathNavigator, CreateAttribute, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XPathNavigator.CreateAttribute?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-text-017 --- GregorianCalendar.AddYears

**question_id:** `case-fault-dn-text-017`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GregorianCalendar.AddYears(time, years)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The resulting DateTime is outside the supported range.

**Answer**

Expect `ArgumentException` from `GregorianCalendar.AddYears`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.GregorianCalendar`.

```text
Operation   GregorianCalendar.AddYears(time, years)
Arrange     The resulting DateTime is outside the supported range.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GregorianCalendar.AddYears overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.gregoriancalendar.addyears)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GregorianCalendar, AddYears, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GregorianCalendar.AddYears?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-018 --- XPathNavigator.Select

**question_id:** `case-fault-dn-text-018`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XPathNavigator.Select(expr)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The XPath expression is not valid.

**Answer**

Expect `XPathException` from `XPathNavigator.Select`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XPath.XPathNavigator`.

```text
Operation   XPathNavigator.Select(expr)
Arrange     The XPath expression is not valid.
Observe     XPathException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XPathNavigator.Select overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xpath.xpathnavigator.select)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XPathNavigator, Select, XPathException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XPathNavigator.Select?
- Where would you handle XPathException if this happened inside a worker?

## case-fault-dn-text-019 --- PersianCalendar.GetEra

**question_id:** `case-fault-dn-text-019`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `PersianCalendar.GetEra(time)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The time parameter represents a date less than MinSupportedDateTime or greater than MaxSupportedDateTime.

**Answer**

Expect `ArgumentOutOfRangeException` from `PersianCalendar.GetEra`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.PersianCalendar`.

```text
Operation   PersianCalendar.GetEra(time)
Arrange     The time parameter represents a date less than MinSupportedDateTime or greater than MaxSupportedDateTime.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [PersianCalendar.GetEra overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.persiancalendar.getera)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `PersianCalendar, GetEra, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in PersianCalendar.GetEra?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-020 --- XmlReader.ReadContentAs

**question_id:** `case-fault-dn-text-020`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlReader.ReadContentAs(returnType, namespaceResolver)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Read Decimal.MaxValue.

**Answer**

Expect `OverflowException` from `XmlReader.ReadContentAs`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadContentAs(returnType, namespaceResolver)
Arrange     Read Decimal.MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlReader.ReadContentAs overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlreader.readcontentas)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlReader, ReadContentAs, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlReader.ReadContentAs?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-dn-text-021 --- TimeOnly.ParseExact

**question_id:** `case-fault-dn-text-021`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TimeOnly.ParseExact(s, formats)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> s does not contain a valid string representation of a time.

**Answer**

Expect `FormatException` from `TimeOnly.ParseExact`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeOnly`.

```text
Operation   TimeOnly.ParseExact(s, formats)
Arrange     s does not contain a valid string representation of a time.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TimeOnly.ParseExact overloads](https://learn.microsoft.com/en-us/dotnet/api/system.timeonly.parseexact)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TimeOnly, ParseExact, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TimeOnly.ParseExact?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-text-022 --- JsonArray.Insert

**question_id:** `case-fault-dn-text-022`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonArray.Insert(index, item)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is less than 0 or index is greater than Count.

**Answer**

Expect `ArgumentOutOfRangeException` from `JsonArray.Insert`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Nodes.JsonArray`.

```text
Operation   JsonArray.Insert(index, item)
Arrange     index is less than 0 or index is greater than Count.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonArray.Insert overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.nodes.jsonarray.insert)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonArray, Insert, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonArray.Insert?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-023 --- Calendar.AddWeeks

**question_id:** `case-fault-dn-text-023`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Calendar.AddWeeks(time, weeks)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> weeks is outside the supported range of the DateTime return value.

**Answer**

Expect `ArgumentOutOfRangeException` from `Calendar.AddWeeks`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.Calendar`.

```text
Operation   Calendar.AddWeeks(time, weeks)
Arrange     weeks is outside the supported range of the DateTime return value.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Calendar.AddWeeks overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.calendar.addweeks)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Calendar, AddWeeks, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Calendar.AddWeeks?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-024 --- JsonProperty.WriteTo

**question_id:** `case-fault-dn-text-024`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonProperty.WriteTo(writer)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The parent JsonDocument has been disposed.

**Answer**

Expect `ObjectDisposedException` from `JsonProperty.WriteTo`. Trace the lifetime back to the component that owns disposal. Keep the owner alive through the last consumer, including deferred work, and release it once that work is complete.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonProperty`.

```text
Operation   JsonProperty.WriteTo(writer)
Arrange     The parent JsonDocument has been disposed.
Observe     ObjectDisposedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonProperty.WriteTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonproperty.writeto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonProperty, WriteTo, ObjectDisposedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonProperty.WriteTo?
- Where would you handle ObjectDisposedException if this happened inside a worker?

## case-fault-dn-text-025 --- Utf8JsonReader.TryGetInt64

**question_id:** `case-fault-dn-text-025`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Utf8JsonReader.TryGetInt64(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The JSON token value isn't a Number.

**Answer**

Expect `InvalidOperationException` from `Utf8JsonReader.TryGetInt64`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonReader`.

```text
Operation   Utf8JsonReader.TryGetInt64(value)
Arrange     The JSON token value isn't a Number.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Utf8JsonReader.TryGetInt64 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.utf8jsonreader.trygetint64)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Utf8JsonReader, TryGetInt64, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Utf8JsonReader.TryGetInt64?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-026 --- HebrewCalendar.GetYear

**question_id:** `case-fault-dn-text-026`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HebrewCalendar.GetYear(time)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> time is outside the range supported by the current HebrewCalendar object.

**Answer**

Expect `ArgumentOutOfRangeException` from `HebrewCalendar.GetYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.GetYear(time)
Arrange     time is outside the range supported by the current HebrewCalendar object.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HebrewCalendar.GetYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.hebrewcalendar.getyear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HebrewCalendar, GetYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HebrewCalendar.GetYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-027 --- String.Replace

**question_id:** `case-fault-dn-text-027`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `String.Replace(oldValue, newValue)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> oldValue is the empty string ("").

**Answer**

Expect `ArgumentException` from `String.Replace`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.Replace(oldValue, newValue)
Arrange     oldValue is the empty string ("").
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [String.Replace overloads](https://learn.microsoft.com/en-us/dotnet/api/system.string.replace)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `String, Replace, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in String.Replace?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-028 --- XmlWriter.WriteSurrogateCharEntity

**question_id:** `case-fault-dn-text-028`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlWriter.WriteSurrogateCharEntity(lowChar, highChar)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> An invalid surrogate character pair was passed.

**Answer**

Expect `ArgumentException` from `XmlWriter.WriteSurrogateCharEntity`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteSurrogateCharEntity(lowChar, highChar)
Arrange     An invalid surrogate character pair was passed.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlWriter.WriteSurrogateCharEntity overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlwriter.writesurrogatecharentity)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlWriter, WriteSurrogateCharEntity, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlWriter.WriteSurrogateCharEntity?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-029 --- XmlReader.ReadElementContentAsFloat

**question_id:** `case-fault-dn-text-029`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlReader.ReadElementContentAsFloat(localName, namespaceURI)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The specified local name and namespace URI do not match that of the current element being read.

**Answer**

Expect `ArgumentException` from `XmlReader.ReadElementContentAsFloat`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadElementContentAsFloat(localName, namespaceURI)
Arrange     The specified local name and namespace URI do not match that of the current element being read.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlReader.ReadElementContentAsFloat overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlreader.readelementcontentasfloat)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlReader, ReadElementContentAsFloat, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlReader.ReadElementContentAsFloat?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-030 --- XmlSchemaValidator.AddSchema

**question_id:** `case-fault-dn-text-030`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlSchemaValidator.AddSchema(schema)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The XmlSchema parameter is invalid.

**Answer**

Expect `XmlSchemaException` from `XmlSchemaValidator.AddSchema`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.Schema.XmlSchemaValidator`.

```text
Operation   XmlSchemaValidator.AddSchema(schema)
Arrange     The XmlSchema parameter is invalid.
Observe     XmlSchemaException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlSchemaValidator.AddSchema overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.schema.xmlschemavalidator.addschema)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlSchemaValidator, AddSchema, XmlSchemaException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlSchemaValidator.AddSchema?
- Where would you handle XmlSchemaException if this happened inside a worker?

## case-fault-dn-text-031 --- XmlWriter.WriteNode

**question_id:** `case-fault-dn-text-031`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlWriter.WriteNode(reader, defattr)` (parameter names shown). Predict the exception for the condition below and describe a control test. Pay attention to which component sees the bad character first.

> reader contains invalid characters.

**Answer**

It depends on the reader. With default `XmlReaderSettings` (`CheckCharacters = true`) the reader rejects `&#1;` while it is being read, so the test observes `XmlException` from the reader, not an exception from the writer. The documented `ArgumentException` from `WriteNode` appears only when the reader passes the character through, for example with `CheckCharacters = false`; the writer, which checks characters by default, then throws `ArgumentException` ("hexadecimal value 0x01, is an invalid character"). Both outcomes were observed on .NET 10.

**Real-world example** — copying an untrusted XML fragment into an outgoing document.

```csharp
var settings = new XmlReaderSettings { CheckCharacters = false };
using var reader = XmlReader.Create(new StringReader("<a>&#1;</a>"), settings);
using var writer = XmlWriter.Create(new StringWriter());
Assert.Throws<ArgumentException>(() => writer.WriteNode(reader, true));
```

Control: run the same copy with default reader settings and assert `XmlException`, then with a clean fragment and assert success. Decide in one place whether invalid characters are rejected at input or stripped, so the error does not depend on which side happens to check.

**Official documentation**

- [XmlWriter.WriteNode](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlwriter.writenode)
- [XmlReaderSettings.CheckCharacters](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlreadersettings.checkcharacters)

**Keywords:** `XmlWriter.WriteNode, XmlException, ArgumentException, CheckCharacters, XML`

**Follow-ups:**

- When would you deliberately set `CheckCharacters = false`, and what must you do instead?
- How would you log the offending position without echoing untrusted content?

## case-fault-dn-text-032 --- HebrewCalendar.IsLeapDay

**question_id:** `case-fault-dn-text-032`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HebrewCalendar.IsLeapDay(year, month, day, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year, month, day, or era is outside the range supported by this calendar.

**Answer**

Expect `ArgumentOutOfRangeException` from `HebrewCalendar.IsLeapDay`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.IsLeapDay(year, month, day, era)
Arrange     year, month, day, or era is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HebrewCalendar.IsLeapDay overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.hebrewcalendar.isleapday)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HebrewCalendar, IsLeapDay, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HebrewCalendar.IsLeapDay?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-033 --- XmlReader.ReadToNextSibling

**question_id:** `case-fault-dn-text-033`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlReader.ReadToNextSibling(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The parameter is an empty string.

**Answer**

Expect `ArgumentException` from `XmlReader.ReadToNextSibling`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadToNextSibling(name)
Arrange     The parameter is an empty string.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlReader.ReadToNextSibling overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlreader.readtonextsibling)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlReader, ReadToNextSibling, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlReader.ReadToNextSibling?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-034 --- TimeSpan.Subtract

**question_id:** `case-fault-dn-text-034`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TimeSpan.Subtract(ts)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The return value is less than MinValue or greater than MaxValue.

**Answer**

Expect `OverflowException` from `TimeSpan.Subtract`. Compare the allowed range with the intermediate values. Choose a wider representation where appropriate or reject the value explicitly. Wrapping silently can turn bad data into plausible output.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeSpan`.

```text
Operation   TimeSpan.Subtract(ts)
Arrange     The return value is less than MinValue or greater than MaxValue.
Observe     OverflowException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TimeSpan.Subtract overloads](https://learn.microsoft.com/en-us/dotnet/api/system.timespan.subtract)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TimeSpan, Subtract, OverflowException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TimeSpan.Subtract?
- Where would you handle OverflowException if this happened inside a worker?

## case-fault-dn-text-035 --- Utf8JsonWriter.WriteNull

**question_id:** `case-fault-dn-text-035`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Utf8JsonWriter.WriteNull(propertyName)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Validation is enabled, and this method would result in writing invalid JSON.

**Answer**

Expect `InvalidOperationException` from `Utf8JsonWriter.WriteNull`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonWriter`.

```text
Operation   Utf8JsonWriter.WriteNull(propertyName)
Arrange     Validation is enabled, and this method would result in writing invalid JSON.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Utf8JsonWriter.WriteNull overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.utf8jsonwriter.writenull)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Utf8JsonWriter, WriteNull, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Utf8JsonWriter.WriteNull?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-036 --- DateOnly.Parse

**question_id:** `case-fault-dn-text-036`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DateOnly.Parse(s)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> s does not contain a valid string representation of a date.

**Answer**

Expect `FormatException` from `DateOnly.Parse`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.DateOnly`.

```text
Operation   DateOnly.Parse(s)
Arrange     s does not contain a valid string representation of a date.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DateOnly.Parse overloads](https://learn.microsoft.com/en-us/dotnet/api/system.dateonly.parse)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DateOnly, Parse, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DateOnly.Parse?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-text-037 --- XmlTextWriter.WriteStartDocument

**question_id:** `case-fault-dn-text-037`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlTextWriter.WriteStartDocument(standalone)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This is not the first write method called after the constructor.

**Answer**

Expect `InvalidOperationException` from `XmlTextWriter.WriteStartDocument`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlTextWriter`.

```text
Operation   XmlTextWriter.WriteStartDocument(standalone)
Arrange     This is not the first write method called after the constructor.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlTextWriter.WriteStartDocument overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmltextwriter.writestartdocument)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlTextWriter, WriteStartDocument, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlTextWriter.WriteStartDocument?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-038 --- XmlWriter.WriteName

**question_id:** `case-fault-dn-text-038`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlWriter.WriteName(name)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> name is not a valid XML name; or name is either null or String.Empty.

**Answer**

Expect `ArgumentException` from `XmlWriter.WriteName`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteName(name)
Arrange     name is not a valid XML name; or name is either null or String.Empty.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlWriter.WriteName overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlwriter.writename)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlWriter, WriteName, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlWriter.WriteName?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-039 --- XmlReader.ReadContentAsBinHex

**question_id:** `case-fault-dn-text-039`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlReader.ReadContentAsBinHex(buffer, index, count)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The XmlReader implementation does not support this method.

**Answer**

Expect `NotSupportedException` from `XmlReader.ReadContentAsBinHex`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadContentAsBinHex(buffer, index, count)
Arrange     The XmlReader implementation does not support this method.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlReader.ReadContentAsBinHex overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlreader.readcontentasbinhex)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlReader, ReadContentAsBinHex, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlReader.ReadContentAsBinHex?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-text-040 --- XmlWriter.WriteCharEntity

**question_id:** `case-fault-dn-text-040`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlWriter.WriteCharEntity(ch)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The character is in the surrogate pair character range, 0xd800 - 0xdfff.

**Answer**

Expect `ArgumentException` from `XmlWriter.WriteCharEntity`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteCharEntity(ch)
Arrange     The character is in the surrogate pair character range, 0xd800 - 0xdfff.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlWriter.WriteCharEntity overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlwriter.writecharentity)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlWriter, WriteCharEntity, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlWriter.WriteCharEntity?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-041 --- JsonArray.Create

**question_id:** `case-fault-dn-text-041`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonArray.Create(element, options)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The element is not a Array.

**Answer**

Expect `InvalidOperationException` from `JsonArray.Create`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Nodes.JsonArray`.

```text
Operation   JsonArray.Create(element, options)
Arrange     The element is not a Array.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonArray.Create overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.nodes.jsonarray.create)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonArray, Create, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonArray.Create?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-042 --- HijriCalendar.GetDaysInYear

**question_id:** `case-fault-dn-text-042`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HijriCalendar.GetDaysInYear(year, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year or era is outside the range supported by this calendar.

**Answer**

Expect `ArgumentOutOfRangeException` from `HijriCalendar.GetDaysInYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HijriCalendar`.

```text
Operation   HijriCalendar.GetDaysInYear(year, era)
Arrange     year or era is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HijriCalendar.GetDaysInYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.hijricalendar.getdaysinyear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HijriCalendar, GetDaysInYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HijriCalendar.GetDaysInYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-043 --- Calendar.AddHours

**question_id:** `case-fault-dn-text-043`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Calendar.AddHours(time, hours)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> hours is outside the supported range of the DateTime return value.

**Answer**

Expect `ArgumentOutOfRangeException` from `Calendar.AddHours`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.Calendar`.

```text
Operation   Calendar.AddHours(time, hours)
Arrange     hours is outside the supported range of the DateTime return value.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Calendar.AddHours overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.calendar.addhours)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Calendar, AddHours, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Calendar.AddHours?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-044 --- TimeZoneInfo.GetAmbiguousTimeOffsets

**question_id:** `case-fault-dn-text-044`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TimeZoneInfo.GetAmbiguousTimeOffsets(dateTimeOffset)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> dateTimeOffset is not an ambiguous time.

**Answer**

Expect `ArgumentException` from `TimeZoneInfo.GetAmbiguousTimeOffsets`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeZoneInfo`.

```text
Operation   TimeZoneInfo.GetAmbiguousTimeOffsets(dateTimeOffset)
Arrange     dateTimeOffset is not an ambiguous time.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TimeZoneInfo.GetAmbiguousTimeOffsets overloads](https://learn.microsoft.com/en-us/dotnet/api/system.timezoneinfo.getambiguoustimeoffsets)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TimeZoneInfo, GetAmbiguousTimeOffsets, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TimeZoneInfo.GetAmbiguousTimeOffsets?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-045 --- XslCompiledTransform.Transform

**question_id:** `case-fault-dn-text-045`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XslCompiledTransform.Transform(input, arguments, results)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> There was an error executing the XSLT transform.

**Answer**

Expect `XsltException` from `XslCompiledTransform.Transform`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.Xsl.XslCompiledTransform`.

```text
Operation   XslCompiledTransform.Transform(input, arguments, results)
Arrange     There was an error executing the XSLT transform.
Observe     XsltException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XslCompiledTransform.Transform overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xsl.xslcompiledtransform.transform)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XslCompiledTransform, Transform, XsltException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XslCompiledTransform.Transform?
- Where would you handle XsltException if this happened inside a worker?

## case-fault-dn-text-046 --- DateTimeFormatInfo.SetAllDateTimePatterns

**question_id:** `case-fault-dn-text-046`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DateTimeFormatInfo.SetAllDateTimePatterns(patterns, format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> This DateTimeFormatInfo object is read-only.

**Answer**

Expect `InvalidOperationException` from `DateTimeFormatInfo.SetAllDateTimePatterns`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.DateTimeFormatInfo`.

```text
Operation   DateTimeFormatInfo.SetAllDateTimePatterns(patterns, format)
Arrange     This DateTimeFormatInfo object is read-only.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DateTimeFormatInfo.SetAllDateTimePatterns overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.datetimeformatinfo.setalldatetimepatterns)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DateTimeFormatInfo, SetAllDateTimePatterns, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DateTimeFormatInfo.SetAllDateTimePatterns?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-047 --- TimeSpan.ToString

**question_id:** `case-fault-dn-text-047`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TimeSpan.ToString(format)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The format parameter is not recognized or is not supported.

**Answer**

Expect `FormatException` from `TimeSpan.ToString`. Keep the original input in a sanitized fixture. Make the expected representation explicit at the producer boundary and test a valid sample alongside the malformed one.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeSpan`.

```text
Operation   TimeSpan.ToString(format)
Arrange     The format parameter is not recognized or is not supported.
Observe     FormatException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TimeSpan.ToString overloads](https://learn.microsoft.com/en-us/dotnet/api/system.timespan.tostring)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TimeSpan, ToString, FormatException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TimeSpan.ToString?
- Where would you handle FormatException if this happened inside a worker?

## case-fault-dn-text-048 --- UniqueId.TryGetGuid

**question_id:** `case-fault-dn-text-048`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UniqueId.TryGetGuid(buffer, offset)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> buffer and offset provide less than 16 valid bytes.

**Answer**

Expect `ArgumentException` from `UniqueId.TryGetGuid`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.UniqueId`.

```text
Operation   UniqueId.TryGetGuid(buffer, offset)
Arrange     buffer and offset provide less than 16 valid bytes.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UniqueId.TryGetGuid overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.uniqueid.trygetguid)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UniqueId, TryGetGuid, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UniqueId.TryGetGuid?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-049 --- IdnMapping.GetUnicode

**question_id:** `case-fault-dn-text-049`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `IdnMapping.GetUnicode(ascii)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> ascii is invalid based on the AllowUnassigned and UseStd3AsciiRules properties, and the IDNA standard.

**Answer**

Expect `ArgumentException` from `IdnMapping.GetUnicode`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.IdnMapping`.

```text
Operation   IdnMapping.GetUnicode(ascii)
Arrange     ascii is invalid based on the AllowUnassigned and UseStd3AsciiRules properties, and the IDNA standard.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [IdnMapping.GetUnicode overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.idnmapping.getunicode)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `IdnMapping, GetUnicode, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in IdnMapping.GetUnicode?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-050 --- JsonSerializer.Deserialize

**question_id:** `case-fault-dn-text-050`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonSerializer.Deserialize(reader, returnType, context)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The GetTypeInfo method on the provided context did not return a compatible JsonTypeInfo for returnType.

**Answer**

Expect `InvalidOperationException` from `JsonSerializer.Deserialize`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonSerializer`.

```text
Operation   JsonSerializer.Deserialize(reader, returnType, context)
Arrange     The GetTypeInfo method on the provided context did not return a compatible JsonTypeInfo for returnType.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonSerializer.Deserialize overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer.deserialize)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonSerializer, Deserialize, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonSerializer.Deserialize?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-051 --- HebrewCalendar.GetMonthsInYear

**question_id:** `case-fault-dn-text-051`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `HebrewCalendar.GetMonthsInYear(year, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year or era is outside the range supported by the current HebrewCalendar object.

**Answer**

Expect `ArgumentOutOfRangeException` from `HebrewCalendar.GetMonthsInYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.GetMonthsInYear(year, era)
Arrange     year or era is outside the range supported by the current HebrewCalendar object.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [HebrewCalendar.GetMonthsInYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.hebrewcalendar.getmonthsinyear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `HebrewCalendar, GetMonthsInYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in HebrewCalendar.GetMonthsInYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-052 --- KoreanCalendar.AddYears

**question_id:** `case-fault-dn-text-052`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `KoreanCalendar.AddYears(time, years)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> years or time is out of range.

**Answer**

Expect `ArgumentOutOfRangeException` from `KoreanCalendar.AddYears`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.KoreanCalendar`.

```text
Operation   KoreanCalendar.AddYears(time, years)
Arrange     years or time is out of range.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [KoreanCalendar.AddYears overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.koreancalendar.addyears)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `KoreanCalendar, AddYears, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in KoreanCalendar.AddYears?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-053 --- EastAsianLunisolarCalendar.ToFourDigitYear

**question_id:** `case-fault-dn-text-053`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `EastAsianLunisolarCalendar.ToFourDigitYear(year)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year is outside the range supported by this calendar.

**Answer**

Expect `ArgumentOutOfRangeException` from `EastAsianLunisolarCalendar.ToFourDigitYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.EastAsianLunisolarCalendar`.

```text
Operation   EastAsianLunisolarCalendar.ToFourDigitYear(year)
Arrange     year is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [EastAsianLunisolarCalendar.ToFourDigitYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.eastasianlunisolarcalendar.tofourdigityear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `EastAsianLunisolarCalendar, ToFourDigitYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in EastAsianLunisolarCalendar.ToFourDigitYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-054 --- Char.ConvertToUtf32

**question_id:** `case-fault-dn-text-054`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Char.ConvertToUtf32(s, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is not a position within s.

**Answer**

Expect `ArgumentOutOfRangeException` from `Char.ConvertToUtf32`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Char`.

```text
Operation   Char.ConvertToUtf32(s, index)
Arrange     index is not a position within s.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Char.ConvertToUtf32 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.char.converttoutf32)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Char, ConvertToUtf32, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Char.ConvertToUtf32?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-055 --- JapaneseCalendar.GetLeapMonth

**question_id:** `case-fault-dn-text-055`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JapaneseCalendar.GetLeapMonth(year, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year or era is outside the range supported by the JapaneseCalendar type.

**Answer**

Expect `ArgumentOutOfRangeException` from `JapaneseCalendar.GetLeapMonth`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.JapaneseCalendar`.

```text
Operation   JapaneseCalendar.GetLeapMonth(year, era)
Arrange     year or era is outside the range supported by the JapaneseCalendar type.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JapaneseCalendar.GetLeapMonth overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.japanesecalendar.getleapmonth)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JapaneseCalendar, GetLeapMonth, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JapaneseCalendar.GetLeapMonth?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-056 --- GroupCollection.CopyTo

**question_id:** `case-fault-dn-text-056`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `GroupCollection.CopyTo(array, arrayIndex)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The length of array - arrayIndex is less than the group collection count.

**Answer**

Expect `ArgumentException` from `GroupCollection.CopyTo`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.RegularExpressions.GroupCollection`.

```text
Operation   GroupCollection.CopyTo(array, arrayIndex)
Arrange     The length of array - arrayIndex is less than the group collection count.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [GroupCollection.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.groupcollection.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `GroupCollection, CopyTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in GroupCollection.CopyTo?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-057 --- Char.CompareTo

**question_id:** `case-fault-dn-text-057`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Char.CompareTo(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> value is not a Char object.

**Answer**

Expect `ArgumentException` from `Char.CompareTo`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Char`.

```text
Operation   Char.CompareTo(value)
Arrange     value is not a Char object.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Char.CompareTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.char.compareto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Char, CompareTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Char.CompareTo?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-058 --- UmAlQuraCalendar.IsLeapDay

**question_id:** `case-fault-dn-text-058`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UmAlQuraCalendar.IsLeapDay(year, month, day, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year, month, day, or era is outside the range supported by the UmAlQuraCalendar class.

**Answer**

Expect `ArgumentOutOfRangeException` from `UmAlQuraCalendar.IsLeapDay`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.UmAlQuraCalendar`.

```text
Operation   UmAlQuraCalendar.IsLeapDay(year, month, day, era)
Arrange     year, month, day, or era is outside the range supported by the UmAlQuraCalendar class.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UmAlQuraCalendar.IsLeapDay overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.umalquracalendar.isleapday)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UmAlQuraCalendar, IsLeapDay, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UmAlQuraCalendar.IsLeapDay?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-059 --- XmlDictionaryWriter.StartCanonicalization

**question_id:** `case-fault-dn-text-059`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlDictionaryWriter.StartCanonicalization(stream, includeComments, inclusivePrefixes)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Method is not implemented yet.

**Answer**

Expect `NotSupportedException` from `XmlDictionaryWriter.StartCanonicalization`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlDictionaryWriter`.

```text
Operation   XmlDictionaryWriter.StartCanonicalization(stream, includeComments, inclusivePrefixes)
Arrange     Method is not implemented yet.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlDictionaryWriter.StartCanonicalization overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmldictionarywriter.startcanonicalization)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlDictionaryWriter, StartCanonicalization, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlDictionaryWriter.StartCanonicalization?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-text-060 --- Regex.IsMatch

**question_id:** `case-fault-dn-text-060`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Regex.IsMatch(input)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> A time-out occurred. For more information about time-outs, see the Remarks section.

**Answer**

Expect `RegexMatchTimeoutException` from `Regex.IsMatch`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.RegularExpressions.Regex`.

```text
Operation   Regex.IsMatch(input)
Arrange     A time-out occurred. For more information about time-outs, see the Remarks section.
Observe     RegexMatchTimeoutException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Regex.IsMatch overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex.ismatch)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Regex, IsMatch, RegexMatchTimeoutException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Regex.IsMatch?
- Where would you handle RegexMatchTimeoutException if this happened inside a worker?

## case-fault-dn-text-061 --- String.Substring

**question_id:** `case-fault-dn-text-061`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `String.Substring(startIndex)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> startIndex is less than zero or greater than the length of this instance.

**Answer**

Expect `ArgumentOutOfRangeException` from `String.Substring`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.Substring(startIndex)
Arrange     startIndex is less than zero or greater than the length of this instance.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [String.Substring overloads](https://learn.microsoft.com/en-us/dotnet/api/system.string.substring)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `String, Substring, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in String.Substring?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-062 --- Regex.Unescape

**question_id:** `case-fault-dn-text-062`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Regex.Unescape(str)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> str includes an unrecognized escape sequence.

**Answer**

Expect `ArgumentException` from `Regex.Unescape`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.RegularExpressions.Regex`.

```text
Operation   Regex.Unescape(str)
Arrange     str includes an unrecognized escape sequence.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Regex.Unescape overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex.unescape)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Regex, Unescape, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Regex.Unescape?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-063 --- XmlElement.SetAttribute

**question_id:** `case-fault-dn-text-063`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlElement.SetAttribute(name, value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The node is read-only.

**Answer**

Expect `ArgumentException` from `XmlElement.SetAttribute`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlElement`.

```text
Operation   XmlElement.SetAttribute(name, value)
Arrange     The node is read-only.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlElement.SetAttribute overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlelement.setattribute)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlElement, SetAttribute, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlElement.SetAttribute?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-064 --- XmlWriter.WriteCData

**question_id:** `case-fault-dn-text-064`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlWriter.WriteCData(text)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The text would result in a non-well formed XML document.

**Answer**

Expect `ArgumentException` from `XmlWriter.WriteCData`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteCData(text)
Arrange     The text would result in a non-well formed XML document.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlWriter.WriteCData overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlwriter.writecdata)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlWriter, WriteCData, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlWriter.WriteCData?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-065 --- XPathExpression.SetContext

**question_id:** `case-fault-dn-text-065`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XPathExpression.SetContext(nsManager)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The XmlNamespaceManager object parameter is not derived from the XmlNamespaceManager class.

**Answer**

Expect `XPathException` from `XPathExpression.SetContext`. Isolate the triggering condition in a small fixture. Preserve the original exception and stack when recording a failure. An unconditional retry with identical inputs can obscure the cause.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XPath.XPathExpression`.

```text
Operation   XPathExpression.SetContext(nsManager)
Arrange     The XmlNamespaceManager object parameter is not derived from the XmlNamespaceManager class.
Observe     XPathException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XPathExpression.SetContext overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xpath.xpathexpression.setcontext)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XPathExpression, SetContext, XPathException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XPathExpression.SetContext?
- Where would you handle XPathException if this happened inside a worker?

## case-fault-dn-text-066 --- Rune.EncodeToUtf16

**question_id:** `case-fault-dn-text-066`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Rune.EncodeToUtf16(destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> destination is not large enough to hold the output.

**Answer**

Expect `ArgumentException` from `Rune.EncodeToUtf16`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Rune`.

```text
Operation   Rune.EncodeToUtf16(destination)
Arrange     destination is not large enough to hold the output.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Rune.EncodeToUtf16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.rune.encodetoutf16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Rune, EncodeToUtf16, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Rune.EncodeToUtf16?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-067 --- String.EndsWith

**question_id:** `case-fault-dn-text-067`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `String.EndsWith(value, comparisonType)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> comparisonType is not a StringComparison value.

**Answer**

Expect `ArgumentException` from `String.EndsWith`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.EndsWith(value, comparisonType)
Arrange     comparisonType is not a StringComparison value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [String.EndsWith overloads](https://learn.microsoft.com/en-us/dotnet/api/system.string.endswith)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `String, EndsWith, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in String.EndsWith?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-068 --- PersianCalendar.ToFourDigitYear

**question_id:** `case-fault-dn-text-068`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `PersianCalendar.ToFourDigitYear(year)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year is less than 0 or greater than 9378.

**Answer**

Expect `ArgumentOutOfRangeException` from `PersianCalendar.ToFourDigitYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.PersianCalendar`.

```text
Operation   PersianCalendar.ToFourDigitYear(year)
Arrange     year is less than 0 or greater than 9378.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [PersianCalendar.ToFourDigitYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.persiancalendar.tofourdigityear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `PersianCalendar, ToFourDigitYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in PersianCalendar.ToFourDigitYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-069 --- DateTimeFormatInfo.GetAbbreviatedMonthName

**question_id:** `case-fault-dn-text-069`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DateTimeFormatInfo.GetAbbreviatedMonthName(month)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> month is less than 1 or greater than 13.

**Answer**

Expect `ArgumentOutOfRangeException` from `DateTimeFormatInfo.GetAbbreviatedMonthName`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.DateTimeFormatInfo`.

```text
Operation   DateTimeFormatInfo.GetAbbreviatedMonthName(month)
Arrange     month is less than 1 or greater than 13.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DateTimeFormatInfo.GetAbbreviatedMonthName overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.datetimeformatinfo.getabbreviatedmonthname)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DateTimeFormatInfo, GetAbbreviatedMonthName, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DateTimeFormatInfo.GetAbbreviatedMonthName?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-070 --- XmlAttribute.RemoveChild

**question_id:** `case-fault-dn-text-070`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlAttribute.RemoveChild(oldChild)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The oldChild is not a child of this node. Or this node is read-only.

**Answer**

Expect `ArgumentException` from `XmlAttribute.RemoveChild`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlAttribute`.

```text
Operation   XmlAttribute.RemoveChild(oldChild)
Arrange     The oldChild is not a child of this node. Or this node is read-only.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlAttribute.RemoveChild overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlattribute.removechild)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlAttribute, RemoveChild, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlAttribute.RemoveChild?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-071 --- String.LastIndexOf

**question_id:** `case-fault-dn-text-071`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `String.LastIndexOf(value, comparisonType)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> comparisonType is not a valid StringComparison value.

**Answer**

Expect `ArgumentException` from `String.LastIndexOf`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.LastIndexOf(value, comparisonType)
Arrange     comparisonType is not a valid StringComparison value.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [String.LastIndexOf overloads](https://learn.microsoft.com/en-us/dotnet/api/system.string.lastindexof)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `String, LastIndexOf, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in String.LastIndexOf?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-072 --- StringBuilder.Remove

**question_id:** `case-fault-dn-text-072`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `StringBuilder.Remove(startIndex, length)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> If startIndex or length is less than zero, or startIndex + length is greater than the length of this instance.

**Answer**

Expect `ArgumentOutOfRangeException` from `StringBuilder.Remove`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.StringBuilder`.

```text
Operation   StringBuilder.Remove(startIndex, length)
Arrange     If startIndex or length is less than zero, or startIndex + length is greater than the length of this instance.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [StringBuilder.Remove overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.stringbuilder.remove)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `StringBuilder, Remove, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in StringBuilder.Remove?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-073 --- TextEncoder.Encode

**question_id:** `case-fault-dn-text-073`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `TextEncoder.Encode(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The TryEncodeUnicodeScalar method failed. The encoder does not implement MaxOutputCharactersPerInputCharacter correctly.

**Answer**

Expect `ArgumentException` from `TextEncoder.Encode`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Encodings.Web.TextEncoder`.

```text
Operation   TextEncoder.Encode(value)
Arrange     The TryEncodeUnicodeScalar method failed. The encoder does not implement MaxOutputCharactersPerInputCharacter correctly.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [TextEncoder.Encode overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.textencoder.encode)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TextEncoder, Encode, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TextEncoder.Encode?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-074 --- DateTime.IsLeapYear

**question_id:** `case-fault-dn-text-074`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DateTime.IsLeapYear(year)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> year is less than 1 or greater than 9999.

**Answer**

Expect `ArgumentOutOfRangeException` from `DateTime.IsLeapYear`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.DateTime`.

```text
Operation   DateTime.IsLeapYear(year)
Arrange     year is less than 1 or greater than 9999.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [DateTime.IsLeapYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.datetime.isleapyear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DateTime, IsLeapYear, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DateTime.IsLeapYear?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-075 --- XmlWriter.WriteQualifiedName

**question_id:** `case-fault-dn-text-075`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `XmlWriter.WriteQualifiedName(localName, ns)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> localName is either null or String.Empty. localName is not a valid name.

**Answer**

Expect `ArgumentException` from `XmlWriter.WriteQualifiedName`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteQualifiedName(localName, ns)
Arrange     localName is either null or String.Empty. localName is not a valid name.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [XmlWriter.WriteQualifiedName overloads](https://learn.microsoft.com/en-us/dotnet/api/system.xml.xmlwriter.writequalifiedname)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `XmlWriter, WriteQualifiedName, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in XmlWriter.WriteQualifiedName?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-076 --- Utf8JsonWriter.WriteBooleanValue

**question_id:** `case-fault-dn-text-076`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Utf8JsonWriter.WriteBooleanValue(value)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> Validation is enabled, and the operation would result in writing invalid JSON.

**Answer**

Expect `InvalidOperationException` from `Utf8JsonWriter.WriteBooleanValue`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonWriter`.

```text
Operation   Utf8JsonWriter.WriteBooleanValue(value)
Arrange     Validation is enabled, and the operation would result in writing invalid JSON.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [Utf8JsonWriter.WriteBooleanValue overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.utf8jsonwriter.writebooleanvalue)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Utf8JsonWriter, WriteBooleanValue, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Utf8JsonWriter.WriteBooleanValue?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-077 --- JsonSerializer.SerializeToNode

**question_id:** `case-fault-dn-text-077`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonSerializer.SerializeToNode(value, jsonTypeInfo)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> There is no compatible JsonConverter for TValue or its serializable members.

**Answer**

Expect `NotSupportedException` from `JsonSerializer.SerializeToNode`. Check the capabilities of the concrete implementation. Choose an implementation that supports the requested operation or reject the request before starting work.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonSerializer`.

```text
Operation   JsonSerializer.SerializeToNode(value, jsonTypeInfo)
Arrange     There is no compatible JsonConverter for TValue or its serializable members.
Observe     NotSupportedException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonSerializer.SerializeToNode overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer.serializetonode)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonSerializer, SerializeToNode, NotSupportedException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonSerializer.SerializeToNode?
- Where would you handle NotSupportedException if this happened inside a worker?

## case-fault-dn-text-078 --- JsonSerializer.SerializeToElement

**question_id:** `case-fault-dn-text-078`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `JsonSerializer.SerializeToElement(value, inputType, context)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The GetTypeInfo method of the provided context returns null for the type to convert.

**Answer**

Expect `InvalidOperationException` from `JsonSerializer.SerializeToElement`. Record the state immediately before the call. Rebuild the fixture for the control case so state left by the failed attempt cannot change the outcome.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonSerializer`.

```text
Operation   JsonSerializer.SerializeToElement(value, inputType, context)
Arrange     The GetTypeInfo method of the provided context returns null for the type to convert.
Observe     InvalidOperationException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [JsonSerializer.SerializeToElement overloads](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer.serializetoelement)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `JsonSerializer, SerializeToElement, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in JsonSerializer.SerializeToElement?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-text-079 --- UmAlQuraCalendar.GetMonthsInYear

**question_id:** `case-fault-dn-text-079`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `UmAlQuraCalendar.GetMonthsInYear(year, era)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> era is outside the range supported by this calendar.

**Answer**

Expect `ArgumentException` from `UmAlQuraCalendar.GetMonthsInYear`. Validate the combination of inputs at the caller. Change one input at a time in the fixture so a different argument check cannot make the test pass by accident.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.UmAlQuraCalendar`.

```text
Operation   UmAlQuraCalendar.GetMonthsInYear(year, era)
Arrange     era is outside the range supported by this calendar.
Observe     ArgumentException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [UmAlQuraCalendar.GetMonthsInYear overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.umalquracalendar.getmonthsinyear)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `UmAlQuraCalendar, GetMonthsInYear, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in UmAlQuraCalendar.GetMonthsInYear?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-text-080 --- CharUnicodeInfo.GetUnicodeCategory

**question_id:** `case-fault-dn-text-080`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `CharUnicodeInfo.GetUnicodeCategory(s, index)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> index is outside the range of valid indexes in s.

**Answer**

Expect `ArgumentOutOfRangeException` from `CharUnicodeInfo.GetUnicodeCategory`. Test the nearest legal boundary as well. Check units and inclusive versus exclusive endpoints before changing an index or limit. Silently clamping a value can hide a caller bug.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.CharUnicodeInfo`.

```text
Operation   CharUnicodeInfo.GetUnicodeCategory(s, index)
Arrange     index is outside the range of valid indexes in s.
Observe     ArgumentOutOfRangeException
Control     Remove that trigger and run the same operation with valid state and arguments.
```

Observe the operation through completion, including any await or deferred enumeration. Assert the exception type independently of localized message text.

**Official documentation**

- [CharUnicodeInfo.GetUnicodeCategory overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.charunicodeinfo.getunicodecategory)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CharUnicodeInfo, GetUnicodeCategory, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CharUnicodeInfo.GetUnicodeCategory?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?
