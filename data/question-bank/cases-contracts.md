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

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system.

On Linux a colon is a legal file-name character, so the call succeeds and creates a file whose name contains the colon (observed on .NET 10). On Windows the OS interprets or rejects the colon (for example as an NTFS alternate data stream name), and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`.

The same reasoning applies to other "invalid format" entries in System.IO reference pages.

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

`SemaphoreSlim.Wait` documents `ObjectDisposedException` for this condition: **The semaphoreSlim instance has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SemaphoreSlim`.

```text
Operation   SemaphoreSlim.Wait(timeout)
Arrange     The semaphoreSlim instance has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UnmanagedMemoryAccessor.ReadUInt16` documents `ObjectDisposedException` for this condition: **The accessor has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.UnmanagedMemoryAccessor`.

```text
Operation   UnmanagedMemoryAccessor.ReadUInt16(position)
Arrange     The accessor has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryReader.ReadChars` documents `ArgumentOutOfRangeException` for this condition: **count is negative**. Compare `count = 0` with `count = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BinaryReader`.

```text
Operation   BinaryReader.ReadChars(count)
Arrange     count is negative.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Monitor.Exit` documents `SynchronizationLockException` for this condition: **The current thread does not own the lock for the specified object**. Compare the thread performing the operation with the thread that acquired the lock. Keep the protected object identical in both runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Monitor`.

```text
Operation   Monitor.Exit(obj)
Arrange     The current thread does not own the lock for the specified object.
Observe     SynchronizationLockException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ReaderWriterLockSlim.TryEnterWriteLock` documents `ObjectDisposedException` for this condition: **The ReaderWriterLockSlim object has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ReaderWriterLockSlim`.

```text
Operation   ReaderWriterLockSlim.TryEnterWriteLock(timeout)
Arrange     The ReaderWriterLockSlim object has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`File.SetLastAccessTime` documents `ArgumentOutOfRangeException` for this condition: **lastAccessTime specifies a value outside the range of dates or times permitted for this operation**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.File`.

```text
Operation   File.SetLastAccessTime(path, lastAccessTime)
Arrange     lastAccessTime specifies a value outside the range of dates or times permitted for this operation.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DirectoryInfo.MoveTo` documents `DirectoryNotFoundException` for this condition: **The destination directory cannot be found**. Create the parent directory in an isolated fixture. Keep the leaf name and access permissions unchanged across runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.DirectoryInfo`.

```text
Operation   DirectoryInfo.MoveTo(destDirName)
Arrange     The destination directory cannot be found.
Observe     DirectoryNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Directory.GetFileSystemEntries` documents `DirectoryNotFoundException` for this condition: **The specified path is invalid (for example, it is on an unmapped drive)**. Create the parent directory in an isolated fixture. Keep the leaf name and access permissions unchanged across runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.GetFileSystemEntries(path)
Arrange     The specified path is invalid (for example, it is on an unmapped drive).
Observe     DirectoryNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Socket.SendPacketsAsync` documents `SocketException` for this condition: **A connectionless Socket is being used and the file being sent exceeds the maximum packet size of the underlying transport**.

Compare with a known working local endpoint using the same address family. Record the socket error code because different failures can share this exception type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.SendPacketsAsync(e)
Arrange     A connectionless Socket is being used and the file being sent exceeds the maximum packet size of the underlying transport.
Observe     SocketException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ZipFileExtensions.ExtractToFileAsync` documents `ObjectDisposedException` for this condition: **The ZipArchive that this entry belongs to has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.ZipFileExtensions`.

```text
Operation   ZipFileExtensions.ExtractToFileAsync(source, destinationFileName, cancellationToken)
Arrange     The ZipArchive that this entry belongs to has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SpinLock.TryEnter` documents `LockRecursionException` for this condition: **Thread ownership tracking is enabled, and the current thread has already acquired this lock**. Run `SpinLock.TryEnter` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `LockRecursionException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SpinLock`.

```text
Operation   SpinLock.TryEnter(timeout, lockTaken)
Arrange     Thread ownership tracking is enabled, and the current thread has already acquired this lock.
Observe     LockRecursionException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Directory.Move` documents `DirectoryNotFoundException` for this condition: **The path specified by sourceDirName is invalid (for example, it is on an unmapped drive)**. Create the parent directory in an isolated fixture. Keep the leaf name and access permissions unchanged across runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.Move(sourceDirName, destDirName)
Arrange     The path specified by sourceDirName is invalid (for example, it is on an unmapped drive).
Observe     DirectoryNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system.

On Linux a colon is a legal file-name character, so the call succeeds and copies the file to a name containing the colon (observed on .NET 10). On Windows the OS interprets or rejects the colon (for example as an NTFS alternate data stream name), and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`.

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

`DeflateStream.Read` documents `ObjectDisposedException` for this condition: **The stream is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.DeflateStream`.

```text
Operation   DeflateStream.Read(buffer, offset, count)
Arrange     The stream is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`HttpListenerPrefixCollection.Remove` documents `ObjectDisposedException` for this condition: **The HttpListener associated with this collection is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.HttpListenerPrefixCollection`.

```text
Operation   HttpListenerPrefixCollection.Remove(uriPrefix)
Arrange     The HttpListener associated with this collection is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Socket.Listen` documents `ObjectDisposedException` for this condition: **The Socket has been closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.Listen(backlog)
Arrange     The Socket has been closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TransportContext.GetChannelBinding` documents `NotSupportedException` for this condition: **kind differs from the required Endpoint value for use with the TransportContext retrieved from the TransportContext property**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.TransportContext`.

```text
Operation   TransportContext.GetChannelBinding(kind)
Arrange     kind differs from the required Endpoint value for use with the TransportContext retrieved from the TransportContext property.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryReader.ReadExactly` documents `EndOfStreamException` for this condition: **The end of the stream is reached before filling the buffer**. Run `BinaryReader.ReadExactly` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `EndOfStreamException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BinaryReader`.

```text
Operation   BinaryReader.ReadExactly(buffer)
Arrange     The end of the stream is reached before filling the buffer.
Observe     EndOfStreamException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`NetworkStream.Write` documents `ObjectDisposedException` for this condition: **The NetworkStream is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.NetworkStream`.

```text
Operation   NetworkStream.Write(buffer)
Arrange     The NetworkStream is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TaskCompletionSource.SetException` documents `InvalidOperationException` for this condition: **The underlying Task is already in one of the three final states: RanToCompletion, Faulted, or Canceled**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskCompletionSource`.

```text
Operation   TaskCompletionSource.SetException(exception)
Arrange     The underlying Task is already in one of the three final states: RanToCompletion, Faulted, or Canceled.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TaskScheduler.TryExecuteTask` documents `InvalidOperationException` for this condition: **The task is not associated with this scheduler**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskScheduler`.

```text
Operation   TaskScheduler.TryExecuteTask(task)
Arrange     The task is not associated with this scheduler.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Dns.GetHostAddresses` documents `ArgumentException` for this condition: **hostNameOrAddress is an invalid IP address**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Dns`.

```text
Operation   Dns.GetHostAddresses(hostNameOrAddress)
Arrange     hostNameOrAddress is an invalid IP address.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`WaitHandle.WaitAny` documents `InvalidOperationException` for this condition: **The waitHandles array contains a transparent proxy for a WaitHandle in another application domain**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.WaitHandle`.

```text
Operation   WaitHandle.WaitAny(waitHandles)
Arrange     The waitHandles array contains a transparent proxy for a WaitHandle in another application domain.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CancellationToken.Register` documents `ObjectDisposedException` for this condition: **The associated CancellationTokenSource has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.CancellationToken`.

```text
Operation   CancellationToken.Register(callback, state)
Arrange     The associated CancellationTokenSource has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ViaHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid via header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.ViaHeaderValue`.

```text
Operation   ViaHeaderValue.Parse(input)
Arrange     input is not valid via header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StringWriter.Write` documents `ObjectDisposedException` for this condition: **The writer is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StringWriter`.

```text
Operation   StringWriter.Write(value)
Arrange     The writer is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ThreadPool.UnsafeQueueUserWorkItem` documents `NotSupportedException` for this condition: **The work item could not be queued**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ThreadPool`.

```text
Operation   ThreadPool.UnsafeQueueUserWorkItem(callBack, state, preferLocal)
Arrange     The work item could not be queued.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Directory.GetFiles` documents `DirectoryNotFoundException` for this condition: **The specified path is not found or is invalid (for example, it is on an unmapped drive)**. Create the parent directory in an isolated fixture. Keep the leaf name and access permissions unchanged across runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.GetFiles(path)
Arrange     The specified path is not found or is invalid (for example, it is on an unmapped drive).
Observe     DirectoryNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`GZipStream.Seek` documents `NotSupportedException` for this condition: **This property is not supported on this stream**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.GZipStream`.

```text
Operation   GZipStream.Seek(offset, origin)
Arrange     This property is not supported on this stream.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IPNetwork.Parse` documents `FormatException` for this condition: **s is not a valid CIDR network string, or the address contains non-zero bits after the network prefix**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.IPNetwork`.

```text
Operation   IPNetwork.Parse(s)
Arrange     s is not a valid CIDR network string, or the address contains non-zero bits after the network prefix.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ZipArchive.CreateAsync` documents `ArgumentException` for this condition: **A Unicode encoding other than UTF-8 was specified for entryNameEncoding**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.ZipArchive`.

```text
Operation   ZipArchive.CreateAsync(stream, mode, leaveOpen, entryNameEncoding, cancellationToken)
Arrange     A Unicode encoding other than UTF-8 was specified for entryNameEncoding.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IPNetwork.Equals` documents `InvalidOperationException` for this condition: **The IPNetwork instance is uninitialized**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.IPNetwork`.

```text
Operation   IPNetwork.Equals(obj)
Arrange     The IPNetwork instance is uninitialized.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TaskCompletionSource.TrySetException` documents `ObjectDisposedException` for this condition: **The Task was disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskCompletionSource`.

```text
Operation   TaskCompletionSource.TrySetException(exception)
Arrange     The Task was disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`AuthenticationHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid authentication header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.AuthenticationHeaderValue`.

```text
Operation   AuthenticationHeaderValue.Parse(input)
Arrange     input is not valid authentication header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Task.ContinueWith` documents `ArgumentOutOfRangeException` for this condition: **The continuationOptions argument specifies an invalid value for TaskContinuationOptions**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.ContinueWith(continuationFunction, state, continuationOptions)
Arrange     The continuationOptions argument specifies an invalid value for TaskContinuationOptions.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BufferedStream.Read` documents `ObjectDisposedException` for this condition: **Methods were called after the stream was closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BufferedStream`.

```text
Operation   BufferedStream.Read(buffer, offset, count)
Arrange     Methods were called after the stream was closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Task.Start` documents `TaskSchedulerException` for this condition: **The scheduler was unable to queue this task**. Run `Task.Start` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `TaskSchedulerException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.Start(scheduler)
Arrange     The scheduler was unable to queue this task.
Observe     TaskSchedulerException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Socket.Select` documents `ObjectDisposedException` for this condition: **One or more sockets was disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.Select(checkRead, checkWrite, checkError, timeout)
Arrange     One or more sockets was disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`NameValueHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid name value header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.NameValueHeaderValue`.

```text
Operation   NameValueHeaderValue.Parse(input)
Arrange     input is not valid name value header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Thread.SetApartmentState` documents `InvalidOperationException` for this condition: **The apartment state has already been initialized**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Thread`.

```text
Operation   Thread.SetApartmentState(state)
Arrange     The apartment state has already been initialized.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`RetryConditionHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid retry condition header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.RetryConditionHeaderValue`.

```text
Operation   RetryConditionHeaderValue.Parse(input)
Arrange     input is not valid retry condition header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StreamReader.ReadBlock` documents `IOException` for this condition: **An I/O error occurred**. Use an isolated readable and writable fixture. Compare the underlying error code as well as the exception class because multiple I/O failures share that class.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StreamReader`.

```text
Operation   StreamReader.ReadBlock(buffer)
Arrange     An I/O error occurred.
Observe     IOException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Directory.GetLastWriteTime` documents `PathTooLongException` for this condition: **The specified path, file name, or both exceed the system-defined maximum length**. Run `Directory.GetLastWriteTime` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `PathTooLongException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Directory`.

```text
Operation   Directory.GetLastWriteTime(path)
Arrange     The specified path, file name, or both exceed the system-defined maximum length.
Observe     PathTooLongException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Monitor.Pulse` documents `SynchronizationLockException` for this condition: **The calling thread does not own the lock for the specified object**. Compare the thread performing the operation with the thread that acquired the lock. Keep the protected object identical in both runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Monitor`.

```text
Operation   Monitor.Pulse(obj)
Arrange     The calling thread does not own the lock for the specified object.
Observe     SynchronizationLockException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Stream.CopyToAsync` documents `NotSupportedException` for this condition: **The current stream does not support reading, or the destination stream does not support writing**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Stream`.

```text
Operation   Stream.CopyToAsync(destination)
Arrange     The current stream does not support reading, or the destination stream does not support writing.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`LazyInitializer.EnsureInitialized` documents `MissingMemberException` for this condition: **Type T does not have a parameterless constructor**. Run `LazyInitializer.EnsureInitialized` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `MissingMemberException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.LazyInitializer`.

```text
Operation   LazyInitializer.EnsureInitialized(target)
Arrange     Type T does not have a parameterless constructor.
Observe     MissingMemberException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Task.WhenAll` documents `ArgumentException` for this condition: **The tasks array contained a null task**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.WhenAll(tasks)
Arrange     The tasks array contained a null task.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`HttpHeaders.GetValues` documents `InvalidOperationException` for this condition: **The header cannot be found**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.HttpHeaders`.

```text
Operation   HttpHeaders.GetValues(name)
Arrange     The header cannot be found.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SpinLock.Exit` documents `SynchronizationLockException` for this condition: **Thread ownership tracking is enabled, and the current thread is not the owner of this lock**. Compare the thread performing the operation with the thread that acquired the lock. Keep the protected object identical in both runs.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SpinLock`.

```text
Operation   SpinLock.Exit(useMemoryBarrier)
Arrange     Thread ownership tracking is enabled, and the current thread is not the owner of this lock.
Observe     SynchronizationLockException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StreamReader.Read` documents `IOException` for this condition: **The number of characters read from the stream is larger than the buffer length**. Use an isolated readable and writable fixture. Compare the underlying error code as well as the exception class because multiple I/O failures share that class.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StreamReader`.

```text
Operation   StreamReader.Read(buffer)
Arrange     The number of characters read from the stream is larger than the buffer length.
Observe     IOException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ProductInfoHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid product info header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.ProductInfoHeaderValue`.

```text
Operation   ProductInfoHeaderValue.Parse(input)
Arrange     input is not valid product info header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`RateLimiter.CreateChained` documents `ArgumentException` for this condition: **limiters is an empty array**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.RateLimiting.RateLimiter`.

```text
Operation   RateLimiter.CreateChained(limiters)
Arrange     limiters is an empty array.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryReader.FillBuffer` documents `ArgumentOutOfRangeException` for this condition: **Requested numBytes is larger than the internal buffer size**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.BinaryReader`.

```text
Operation   BinaryReader.FillBuffer(numBytes)
Arrange     Requested numBytes is larger than the internal buffer size.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`PipeWriter.GetSpan` documents `OutOfMemoryException` for this condition: **The requested buffer size is not available**. Run `PipeWriter.GetSpan` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `OutOfMemoryException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Pipelines.PipeWriter`.

```text
Operation   PipeWriter.GetSpan(sizeHint)
Arrange     The requested buffer size is not available.
Observe     OutOfMemoryException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system.

On Linux a colon is a legal file-name character, so the call succeeds when such a file exists, and throws `FileNotFoundException` when it does not (both observed on .NET 10). On Windows creating that file can already fail, and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`.

Write the test so it fails for the right reason: create the file first, otherwise a `FileNotFoundException` can be mistaken for a format check.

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

## case-fault-dn-io-058 --- DirectoryInfo.CreateSubdirectory

**question_id:** `case-fault-dn-io-058`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `DirectoryInfo.CreateSubdirectory(path)` (parameter names shown). The API reference still lists `NotSupportedException` for the condition below. Predict what the test actually observes on .NET 10, explain why, and describe a control test.

> path contains a colon character (:) that is not part of a drive label ("C:\\").

**Answer**

Do not expect `NotSupportedException`. That entry is carried over from .NET Framework, which rejected colons outside the drive label before calling the OS. Since .NET Core 2.1 the runtime no longer performs that format check and passes the path to the operating system.

On Linux a colon is a legal file-name character, so the call succeeds and creates a directory whose name contains the colon (observed on .NET 10). On Windows the OS interprets or rejects the colon (for example as an NTFS alternate data stream name), and any failure surfaces as an OS error such as `IOException`, not as an up-front `NotSupportedException`.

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

`File.GetUnixFileMode` documents `FileNotFoundException` for this condition: **The file cannot be found**. Use an existing readable file in an existing directory. Remove only the file from a disposable copy to isolate a missing leaf from a missing parent.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.File`.

```text
Operation   File.GetUnixFileMode(path)
Arrange     The file cannot be found.
Observe     FileNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Task.WaitAll` documents `ArgumentException` for this condition: **The tasks argument contains a null element**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.WaitAll(tasks)
Arrange     The tasks argument contains a null element.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TaskFactory.FromAsync` documents `ArgumentOutOfRangeException` for this condition: **creationOptions specifies an invalid TaskCreationOptions value. For more information, see the Remarks for FromAsync**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskFactory`.

```text
Operation   TaskFactory.FromAsync(asyncResult, endMethod, creationOptions)
Arrange     creationOptions specifies an invalid TaskCreationOptions value. For more information, see the Remarks for FromAsync
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Task.Run` documents `TaskCanceledException` for this condition: **The task has been canceled**. Run `Task.Run` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `TaskCanceledException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.Run(function, cancellationToken)
Arrange     The task has been canceled.
Observe     TaskCanceledException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Thread.Start` documents `InvalidOperationException` for this condition: **This thread was created using a ThreadStart delegate instead of a ParameterizedThreadStart delegate**. Build two independent instances.

Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Thread`.

```text
Operation   Thread.Start(parameter)
Arrange     This thread was created using a ThreadStart delegate instead of a ParameterizedThreadStart delegate.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SemaphoreSlim.Release` documents `SemaphoreFullException` for this condition: **The SemaphoreSlim has already reached its maximum size**. Run `SemaphoreSlim.Release` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `SemaphoreFullException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SemaphoreSlim`.

```text
Operation   SemaphoreSlim.Release(releaseCount)
Arrange     The SemaphoreSlim has already reached its maximum size.
Observe     SemaphoreFullException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TaskFactory.ContinueWhenAll` documents `ArgumentException` for this condition: **The tasks array is empty or contains a null value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskFactory`.

```text
Operation   TaskFactory.ContinueWhenAll(tasks, continuationFunction)
Arrange     The tasks array is empty or contains a null value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MemoryMappedFile.OpenExisting` documents `FileNotFoundException` for this condition: **The file specified for mapName does not exist**. Use an existing readable file in an existing directory. Remove only the file from a disposable copy to isolate a missing leaf from a missing parent.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.MemoryMappedFiles.MemoryMappedFile`.

```text
Operation   MemoryMappedFile.OpenExisting(mapName)
Arrange     The file specified for mapName does not exist.
Observe     FileNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ReaderWriterLock.DowngradeFromWriterLock` documents `ApplicationException` for this condition: **The thread does not have the writer lock**. Run `ReaderWriterLock.DowngradeFromWriterLock` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `ApplicationException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ReaderWriterLock`.

```text
Operation   ReaderWriterLock.DowngradeFromWriterLock(lockCookie)
Arrange     The thread does not have the writer lock.
Observe     ApplicationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TaskFactory.StartNew` documents `ArgumentOutOfRangeException` for this condition: **The creationOptions parameter specifies an invalid value**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.TaskFactory`.

```text
Operation   TaskFactory.StartNew(function, state, creationOptions)
Arrange     The creationOptions parameter specifies an invalid value.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ThreadPool.RegisterWaitForSingleObject` documents `ArgumentOutOfRangeException` for this condition: **The millisecondsTimeOutInterval parameter is less than -1**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ThreadPool`.

```text
Operation   ThreadPool.RegisterWaitForSingleObject(waitObject, callBack, state, millisecondsTimeOutInterval, executeOnlyOnce)
Arrange     The millisecondsTimeOutInterval parameter is less than -1.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Socket.Disconnect` documents `SocketException` for this condition: **An error occurred when attempting to access the socket**. Compare with a known working local endpoint using the same address family. Record the socket error code because different failures can share this exception type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.Socket`.

```text
Operation   Socket.Disconnect(reuseSocket)
Arrange     An error occurred when attempting to access the socket.
Observe     SocketException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MemoryStream.WriteTo` documents `ObjectDisposedException` for this condition: **The current or target stream is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.MemoryStream`.

```text
Operation   MemoryStream.WriteTo(stream)
Arrange     The current or target stream is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MemoryStream.WriteByte` documents `ObjectDisposedException` for this condition: **The current stream is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.MemoryStream`.

```text
Operation   MemoryStream.WriteByte(value)
Arrange     The current stream is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ManualResetEventSlim.Wait` documents `ObjectDisposedException` for this condition: **The object has already been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.ManualResetEventSlim`.

```text
Operation   ManualResetEventSlim.Wait(timeout)
Arrange     The object has already been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UdpClient.JoinMulticastGroup` documents `ArgumentException` for this condition: **The IP address is not compatible with the AddressFamily value that defines the addressing scheme of the socket**.

Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Sockets.UdpClient`.

```text
Operation   UdpClient.JoinMulticastGroup(multicastAddr)
Arrange     The IP address is not compatible with the AddressFamily value that defines the addressing scheme of the socket.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StringReader.Read` documents `ObjectDisposedException` for this condition: **The current string reader instance is closed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.StringReader`.

```text
Operation   StringReader.Read(buffer)
Arrange     The current string reader instance is closed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Task.WhenAny` documents `ArgumentException` for this condition: **The tasks array contained a null task, or was empty**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Tasks.Task`.

```text
Operation   Task.WhenAny(tasks)
Arrange     The tasks array contained a null task, or was empty.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SpinWait.SpinOnce` documents `ArgumentOutOfRangeException` for this condition: **sleep1Threshold is less than -1**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.SpinWait`.

```text
Operation   SpinWait.SpinOnce(sleep1Threshold)
Arrange     sleep1Threshold is less than -1.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TransferCodingWithQualityHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid transfer-coding with quality header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.TransferCodingWithQualityHeaderValue`.

```text
Operation   TransferCodingWithQualityHeaderValue.Parse(input)
Arrange     input is not valid transfer-coding with quality header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`RangeConditionHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid range Condition header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.RangeConditionHeaderValue`.

```text
Operation   RangeConditionHeaderValue.Parse(input)
Arrange     input is not valid range Condition header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CacheControlHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid cache-control header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.CacheControlHeaderValue`.

```text
Operation   CacheControlHeaderValue.Parse(input)
Arrange     input is not valid cache-control header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`EntityTagHeaderValue.Parse` documents `FormatException` for this condition: **input is not valid entity tag header value information**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.Http.Headers.EntityTagHeaderValue`.

```text
Operation   EntityTagHeaderValue.Parse(input)
Arrange     input is not valid entity tag header value information.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CancellationTokenSource.CancelAfter` documents `ObjectDisposedException` for this condition: **The exception thrown when this CancellationTokenSource has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.CancellationTokenSource`.

```text
Operation   CancellationTokenSource.CancelAfter(delay)
Arrange     The exception thrown when this CancellationTokenSource has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Barrier.AddParticipants` documents `InvalidOperationException` for this condition: **The method was invoked from within a post-phase action**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Threading.Barrier`.

```text
Operation   Barrier.AddParticipants(participantCount)
Arrange     The method was invoked from within a post-phase action.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IPAddressInformationCollection.CopyTo` documents `InvalidCastException` for this condition: **The elements in this IPAddressInformation cannot be cast automatically to the type of the destination array**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Net.NetworkInformation.IPAddressInformationCollection`.

```text
Operation   IPAddressInformationCollection.CopyTo(array, offset)
Arrange     The elements in this IPAddressInformation cannot be cast automatically to the type of the destination array.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ZipFile.ExtractToDirectory` documents `FileNotFoundException` for this condition: **sourceArchiveFileName was not found**. Use an existing readable file in an existing directory. Remove only the file from a disposable copy to isolate a missing leaf from a missing parent.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.IO.Compression.ZipFile`.

```text
Operation   ZipFile.ExtractToDirectory(sourceArchiveFileName, destinationDirectoryName)
Arrange     sourceArchiveFileName was not found.
Observe     FileNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [ZipFile.ExtractToDirectory overloads](https://learn.microsoft.com/en-us/dotnet/api/system.io.compression.zipfile.extracttodirectory)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ZipFile, ExtractToDirectory, FileNotFoundException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ZipFile.ExtractToDirectory?
- Where would you handle FileNotFoundException if this happened inside a worker?


## case-fault-dn-io-incident-01 --- A decoder sees half a frame

**question_id:** `case-fault-dn-io-incident-01`\
**topic_id:** `case-fault-dn-io`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A decoder sees half a frame. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await stream.ReadAsync(buffer,ct); Decode(buffer);
```

**Answer**

**What happens.** `Stream.ReadAsync(buffer)` returns as soon as *some* data is available and reports how many bytes it read, possibly fewer than `buffer.Length`. Network streams, pipes, `SslStream` and decompression streams often return partial reads. The code ignores the return value and decodes a buffer that is only half filled, with the rest left over from a previous frame.

**Fix.** Use `ReadExactlyAsync(buffer, ct)` (.NET 7+). It loops until the buffer is full and throws `EndOfStreamException` if the stream ends early, which correctly reports a truncated frame. Validate the frame length from the header against a maximum before allocating or reading.

**Watch for.** `ReadAtLeastAsync` is the alternative when you can accept a minimum. For framed protocols, `System.IO.Pipelines` handles partial reads and buffering for you. The regression test: a stream wrapper that returns at most 3 bytes per read, and an assertion that the decoded frame equals the expected bytes. Add a truncated stream and assert `EndOfStreamException`.

**Real-world example** — corrected fragment

```csharp
await stream.ReadExactlyAsync(buffer,ct); Decode(buffer);
```

**Regression check** — Return one byte per read then truncate the final frame. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Stream.ReadExactlyAsync](https://learn.microsoft.com/en-us/dotnet/api/system.io.stream.readexactlyasync)

**Keywords:** `Streams, networking and tasks - failure analysis, scenario, half, frame`

**Follow-ups:**

- What changes if zero bytes arrive before the next frame?
- What would a caller relying on the previous behavior need to change?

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

`INumberBase.CreateTruncating` documents `NotSupportedException` for this condition: **TOther is not supported**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.CreateTruncating(value)
Arrange     TOther is not supported.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ResourceSet.GetObject` documents `ObjectDisposedException` for this condition: **The object has been closed or disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceSet`.

```text
Operation   ResourceSet.GetObject(name)
Arrange     The object has been closed or disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Vector.AsVectorUInt16` documents `NotSupportedException` for this condition: **The type of value (T) is not supported**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.AsVectorUInt16(value)
Arrange     The type of value (T) is not supported.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Math.Abs` documents `OverflowException` for this condition: **value equals MinValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Math`.

```text
Operation   Math.Abs(value)
Arrange     value equals MinValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`PreserializedResourceWriter.AddActivatorResource` documents `ArgumentException` for this condition: **The object's type is Stream, but it is unseekable**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.Extensions.PreserializedResourceWriter`.

```text
Operation   PreserializedResourceWriter.AddActivatorResource(name, value, typeName, closeAfterWrite)
Arrange     The object's type is Stream, but it is unseekable.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CultureInfoConverter.ConvertFrom` documents `NotSupportedException` for this condition: **The conversion cannot be performed**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.CultureInfoConverter`.

```text
Operation   CultureInfoConverter.ConvertFrom(context, culture, value)
Arrange     The conversion cannot be performed.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.ModPow` documents `ArgumentOutOfRangeException` for this condition: **exponent is negative**. Compare `exponent = 0` with `exponent = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.ModPow(value, exponent, modulus)
Arrange     exponent is negative.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ResourceWriter.AddResourceData` documents `InvalidOperationException` for this condition: **The current ResourceWriter object is not initialized. The probable cause is that the ResourceWriter object is closed**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceWriter`.

```text
Operation   ResourceWriter.AddResourceData(name, typeName, serializedData)
Arrange     The current ResourceWriter object is not initialized. The probable cause is that the ResourceWriter object is closed.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Random.NextInt64` documents `ArgumentOutOfRangeException` for this condition: **maxValue is less than 0**. Compare `maxValue = 0` with `maxValue = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Random`.

```text
Operation   Random.NextInt64(maxValue)
Arrange     maxValue is less than 0.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Convert.ToUInt16` documents `OverflowException` for this condition: **value is greater than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ToUInt16(value)
Arrange     value is greater than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Double.CompareTo` documents `ArgumentException` for this condition: **value is not a Double**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Double`.

```text
Operation   Double.CompareTo(value)
Arrange     value is not a Double.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`PropertyDescriptorCollection.RemoveAt` documents `NotSupportedException` for this condition: **The collection is read-only**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.PropertyDescriptorCollection`.

```text
Operation   PropertyDescriptorCollection.RemoveAt(index)
Arrange     The collection is read-only.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToString` documents `ArgumentOutOfRangeException` for this condition: **startIndex is less than zero or greater than the length of value minus 1**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToString(value, startIndex)
Arrange     startIndex is less than zero or greater than the length of value minus 1.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Vector.StoreAlignedNonTemporal` documents `NotSupportedException` for this condition: **The type of source (T) is not supported**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.StoreAlignedNonTemporal(source, destination)
Arrange     The type of source (T) is not supported.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.ToByteArray` documents `OverflowException` for this condition: **If isUnsigned is true and Sign is negative**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.ToByteArray(isUnsigned, isBigEndian)
Arrange     If isUnsigned is true and Sign is negative.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Int32.ToString` documents `FormatException` for this condition: **format is invalid or not supported**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Int32`.

```text
Operation   Int32.ToString(format)
Arrange     format is invalid or not supported.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`RangeAttribute.IsValid` documents `InvalidOperationException` for this condition: **The current attribute is ill-formed**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.RangeAttribute`.

```text
Operation   RangeAttribute.IsValid(value)
Arrange     The current attribute is ill-formed.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

No. The condition needs .NET Remoting (`MarshalByRefObject` proxies across application domains or processes), which does not exist in .NET Core or .NET 5+, so there is no way to create a cross-process remoted object to pass in.

The documentation line is inherited from .NET Framework. A useful .NET 10 test covers what can happen: `GetProperties(null)` returns an empty collection rather than throwing, and properties added through a custom `TypeDescriptionProvider` appear only after the provider is registered.

Both behaviours affect property grids, data binding and model binders that use `TypeDescriptor`.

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

`INumberBase.Parse` documents `OverflowException` for this condition: **s is not representable by TSelf**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.Parse(s, style, provider)
Arrange     s is not representable by TSelf.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Decimal.ToSByte` documents `OverflowException` for this condition: **value is less than MinValue or greater than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Decimal`.

```text
Operation   Decimal.ToSByte(value)
Arrange     value is less than MinValue or greater than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.DivRem` documents `DivideByZeroException` for this condition: **divisor is 0 (zero)**. Run `BigInteger.DivRem` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `DivideByZeroException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.DivRem(dividend, divisor, remainder)
Arrange     divisor is 0 (zero).
Observe     DivideByZeroException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToInt64` documents `ArgumentOutOfRangeException` for this condition: **The length of value is less than 8**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToInt64(value)
Arrange     The length of value is less than 8.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TypeConverter.ConvertFromString` documents `NotSupportedException` for this condition: **The string cannot be converted into the appropriate object**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.TypeConverter`.

```text
Operation   TypeConverter.ConvertFromString(text)
Arrange     The string cannot be converted into the appropriate object.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Vector.WithElement` documents `NotSupportedException` for this condition: **The type of vector (T) is not supported**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.WithElement(vector, index, value)
Arrange     The type of vector (T) is not supported.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Validator.TryValidateProperty` documents `ArgumentException` for this condition: **The MemberName property of validationContext is not a valid property**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.Validator`.

```text
Operation   Validator.TryValidateProperty(value, validationContext, validationResults)
Arrange     The MemberName property of validationContext is not a valid property.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToInt128` documents `ArgumentOutOfRangeException` for this condition: **The length of value is less than 16**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToInt128(value)
Arrange     The length of value is less than 16.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Matrix3x2.WithRow` documents `ArgumentOutOfRangeException` for this condition: **index was less than zero or greater than or equal to the number of rows (3)**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Matrix3x2`.

```text
Operation   Matrix3x2.WithRow(index, value)
Arrange     index was less than zero or greater than or equal to the number of rows (3).
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StringConverter.ConvertFrom` documents `NotSupportedException` for this condition: **The conversion could not be performed**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.StringConverter`.

```text
Operation   StringConverter.ConvertFrom(context, culture, value)
Arrange     The conversion could not be performed.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ResourceManager.GetResourceSet` documents `MissingManifestResourceException` for this condition: **tryParents is true, no usable set of resources has been found, and there are no default culture resources**.

Run `ResourceManager.GetResourceSet` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `MissingManifestResourceException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceManager`.

```text
Operation   ResourceManager.GetResourceSet(culture, createIfNotExists, tryParents)
Arrange     tryParents is true, no usable set of resources has been found, and there are no default culture resources.
Observe     MissingManifestResourceException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Uri.MakeRelativeUri` documents `InvalidOperationException` for this condition: **This instance represents a relative URI, and this property is valid only for absolute URIs**. Build two independent instances.

Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.MakeRelativeUri(uri)
Arrange     This instance represents a relative URI, and this property is valid only for absolute URIs.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`INumber.Clamp` documents `ArgumentException` for this condition: **min is greater than max**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumber`.

```text
Operation   INumber.Clamp(value, min, max)
Arrange     min is greater than max.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.Log10` documents `ArgumentOutOfRangeException` for this condition: **The base 10 log of value is out of range of the Double data type**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.Log10(value)
Arrange     The base 10 log of value is out of range of the Double data type.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Environment.GetEnvironmentVariables` documents `ArgumentException` for this condition: **target contains an illegal value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Environment`.

```text
Operation   Environment.GetEnvironmentVariables(target)
Arrange     target contains an illegal value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TypeDescriptor.CreateInstance` documents `ArgumentException` for this condition: **argTypes and args have different number of elements**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.TypeDescriptor`.

```text
Operation   TypeDescriptor.CreateInstance(provider, objectType, argTypes, args)
Arrange     argTypes and args have different number of elements.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`LengthAttribute.IsValid` documents `InvalidOperationException` for this condition: **MinimumLength is less than zero or MaximumLength is less than MinimumLength**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.LengthAttribute`.

```text
Operation   LengthAttribute.IsValid(value)
Arrange     MinimumLength is less than zero or MaximumLength is less than MinimumLength.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IBinaryInteger.ReadBigEndian` documents `OverflowException` for this condition: **source is not representable by TSelf**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.IBinaryInteger`.

```text
Operation   IBinaryInteger.ReadBigEndian(source, isUnsigned)
Arrange     source is not representable by TSelf
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Convert.ChangeType` documents `ArgumentException` for this condition: **typeCode is invalid**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ChangeType(value, typeCode)
Arrange     typeCode is invalid.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ResourceManager.GetSatelliteContractVersion` documents `ArgumentException` for this condition: **The Version found in the assembly a is invalid**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Resources.ResourceManager`.

```text
Operation   ResourceManager.GetSatelliteContractVersion(a)
Arrange     The Version found in the assembly a is invalid.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Enum.HasFlag` documents `ArgumentException` for this condition: **flag is a different type than the current instance**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Enum`.

```text
Operation   Enum.HasFlag(flag)
Arrange     flag is a different type than the current instance.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToInt16` documents `ArgumentOutOfRangeException` for this condition: **The length of value is less than 2**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToInt16(value)
Arrange     The length of value is less than 2.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`LicenseManager.Validate` documents `LicenseException` for this condition: **A License cannot be granted**. Run `LicenseManager.Validate` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `LicenseException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.LicenseManager`.

```text
Operation   LicenseManager.Validate(type)
Arrange     A License cannot be granted.
Observe     LicenseException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Decimal.GetBits` documents `ArgumentException` for this condition: **The destination span was not long enough to store the binary representation**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Decimal`.

```text
Operation   Decimal.GetBits(d, destination)
Arrange     The destination span was not long enough to store the binary representation.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Uri.FromHex` documents `ArgumentException` for this condition: **digit is not a valid hexadecimal digit (0-9, a-f, A-F)**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.FromHex(digit)
Arrange     digit is not a valid hexadecimal digit (0-9, a-f, A-F).
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.ToString` documents `FormatException` for this condition: **format is not a valid format string**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.ToString(format)
Arrange     format is not a valid format string.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MinLengthAttribute.IsValid` documents `InvalidOperationException` for this condition: **Length is less than zero**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.MinLengthAttribute`.

```text
Operation   MinLengthAttribute.IsValid(value)
Arrange     Length is less than zero.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`INumberBase.TryConvertToChecked` documents `OverflowException` for this condition: **value is not representable by TOther**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.TryConvertToChecked(value, result)
Arrange     value is not representable by TOther.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BackgroundWorker.ReportProgress` documents `InvalidOperationException` for this condition: **The WorkerReportsProgress property is set to false**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.BackgroundWorker`.

```text
Operation   BackgroundWorker.ReportProgress(percentProgress)
Arrange     The WorkerReportsProgress property is set to false.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Random.GetItems` documents `ArgumentOutOfRangeException` for this condition: **length is not zero or a positive number**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Random`.

```text
Operation   Random.GetItems(choices, length)
Arrange     length is not zero or a positive number.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToUInt32` documents `ArgumentOutOfRangeException` for this condition: **The length of value is less than 4**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToUInt32(value)
Arrange     The length of value is less than 4.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Convert.ToHexStringLower` documents `ArgumentOutOfRangeException` for this condition: **bytes is too large to be encoded**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ToHexStringLower(bytes)
Arrange     bytes is too large to be encoded.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Vector.StoreAligned` documents `AccessViolationException` for this condition: **destination is not 16-byte aligned**. Run `Vector.StoreAligned` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `AccessViolationException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector`.

```text
Operation   Vector.StoreAligned(source, destination)
Arrange     destination is not 16-byte aligned.
Observe     AccessViolationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Uri.GetLeftPart` documents `ArgumentException` for this condition: **The specified part is not valid**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.GetLeftPart(part)
Arrange     The specified part is not valid.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Decimal.ToInt64` documents `OverflowException` for this condition: **d is less than MinValue or greater than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Decimal`.

```text
Operation   Decimal.ToInt64(d)
Arrange     d is less than MinValue or greater than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.Log` documents `ArgumentOutOfRangeException` for this condition: **The natural log of value is out of range of the Double data type**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.Log(value)
Arrange     The natural log of value is out of range of the Double data type.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`VersionConverter.ConvertFrom` documents `FormatException` for this condition: **value is not a valid Version string**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.VersionConverter`.

```text
Operation   VersionConverter.ConvertFrom(context, culture, value)
Arrange     value is not a valid Version string.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToBoolean` documents `ArgumentOutOfRangeException` for this condition: **The length of value is less than 1**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToBoolean(value)
Arrange     The length of value is less than 1.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BigInteger.Parse` documents `FormatException` for this condition: **value is not in the correct format**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.BigInteger`.

```text
Operation   BigInteger.Parse(value)
Arrange     value is not in the correct format.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Vector4.CopyTo` documents `ArgumentException` for this condition: **The number of elements in the source vector is greater than the number of elements available in the destination span**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.Vector4`.

```text
Operation   Vector4.CopyTo(destination)
Arrange     The number of elements in the source vector is greater than the number of elements available in the destination span.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitConverter.ToChar` documents `ArgumentOutOfRangeException` for this condition: **The length of value is less than the length of a Char**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.BitConverter`.

```text
Operation   BitConverter.ToChar(value)
Arrange     The length of value is less than the length of a Char.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`INumberBase.TryParse` documents `ArgumentException` for this condition: **style is not a supported NumberStyles value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Numerics.INumberBase`.

```text
Operation   INumberBase.TryParse(s, style, provider, result)
Arrange     style is not a supported NumberStyles value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Enum.TryFormat` documents `FormatException` for this condition: **The format parameter contains an invalid value**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Enum`.

```text
Operation   Enum.TryFormat(value, destination, charsWritten, format)
Arrange     The format parameter contains an invalid value.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Guid.ParseExact` documents `FormatException` for this condition: **input is not in the format specified by format**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Guid`.

```text
Operation   Guid.ParseExact(input, format)
Arrange     input is not in the format specified by format.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MaxLengthAttribute.IsValid` documents `InvalidOperationException` for this condition: **Length is zero or less than negative one**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.ComponentModel.DataAnnotations.MaxLengthAttribute`.

```text
Operation   MaxLengthAttribute.IsValid(value)
Arrange     Length is zero or less than negative one.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Convert.ToDateTime` documents `InvalidCastException` for this condition: **This conversion is not supported**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Convert`.

```text
Operation   Convert.ToDateTime(value)
Arrange     This conversion is not supported.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Uri.GetComponents` documents `InvalidOperationException` for this condition: **The current Uri is not an absolute URI. Relative URIs cannot be used with this method**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Uri`.

```text
Operation   Uri.GetComponents(components, format)
Arrange     The current Uri is not an absolute URI. Relative URIs cannot be used with this method.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [Uri.GetComponents overloads](https://learn.microsoft.com/en-us/dotnet/api/system.uri.getcomponents)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Uri, GetComponents, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Uri.GetComponents?
- Where would you handle InvalidOperationException if this happened inside a worker?


## case-fault-csharp-incident-01 --- A sensor value of 300 becomes 44

**question_id:** `case-fault-csharp-incident-01`\
**topic_id:** `case-fault-csharp`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A sensor value of 300 becomes 44. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
byte value=unchecked((byte)reading);
```

**Answer**

**What happens.** Casting an `int` to `byte` keeps only the low 8 bits. `300` is `0x12C`, and dropping the high bits leaves `0x2C`, which is `44`. In an `unchecked` context (the default for non-constant expressions) the cast never fails, so an out-of-range sensor reading is published as a plausible but wrong value.

**Fix.** Validate the range explicitly and decide what out-of-range means: reject it (`checked((byte)reading)` throws `OverflowException`), clamp it (`Math.Clamp`) if the protocol allows that, or widen the type if 300 is a legitimate value. Don't let the cast silently define the behaviour.

**Watch for.** `<CheckForOverflowUnderflow>` turns on checked arithmetic project-wide, which is useful in tests but costs a little in hot paths. `byte.CreateChecked(reading)` and `CreateSaturating` express the intent in generic math. The regression test: `Assert.Throws<OverflowException>(() => Convert(300))`, plus `255` and `0` as valid boundary cases.

**Real-world example** — corrected fragment

```text
byte value=checked((byte)reading);
```

**Regression check** — Accept 255 and expect OverflowException for 256. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [checked and unchecked statements](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/checked-and-unchecked)
- [Explicit numeric conversions](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/numeric-conversions#explicit-numeric-conversions)

**Keywords:** `Conversions and numeric limits - failure analysis, scenario, value, becomes`

**Follow-ups:**

- What changes if negative readings signal a fault?
- What would a caller relying on the previous behavior need to change?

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

`Array.Reverse` documents `RankException` for this condition: **array is multidimensional**. Run `Array.Reverse` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `RankException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.Reverse(array)
Arrange     array is multidimensional.
Observe     RankException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ImmutableArrayExtensions.Last` documents `InvalidOperationException` for this condition: **The collection is empty**. Compare an empty sequence with one containing a single zero. Zero supplies an actual element, whereas an empty sequence supplies no candidate at all.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.ImmutableArrayExtensions`.

```text
Operation   ImmutableArrayExtensions.Last(builder)
Arrange     The collection is empty.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ConcurrentDictionary.AddOrUpdate` documents `OverflowException` for this condition: **The dictionary contains too many elements**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.ConcurrentDictionary`.

```text
Operation   ConcurrentDictionary.AddOrUpdate(key, addValueFactory, updateValueFactory)
Arrange     The dictionary contains too many elements.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ICollection.Add` documents `NotSupportedException` for this condition: **The ICollection is read-only**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.ICollection`.

```text
Operation   ICollection.Add(item)
Arrange     The ICollection is read-only.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`NameValueCollection.GetValues` documents `ArgumentOutOfRangeException` for this condition: **index is outside the valid range of indexes for the collection**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.NameValueCollection`.

```text
Operation   NameValueCollection.GetValues(index)
Arrange     index is outside the valid range of indexes for the collection.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IProducerConsumerCollection.CopyTo` documents `ArgumentOutOfRangeException` for this condition: **index is less than zero**. Compare `index = 0` with `index = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.IProducerConsumerCollection`.

```text
Operation   IProducerConsumerCollection.CopyTo(array, index)
Arrange     index is less than zero.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BlockingCollection.CopyTo` documents `ArgumentOutOfRangeException` for this condition: **The index argument is less than zero**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.BlockingCollection`.

```text
Operation   BlockingCollection.CopyTo(array, index)
Arrange     The index argument is less than zero.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.ReadUIntPtrBigEndian` documents `ArgumentOutOfRangeException` for this condition: **source is too small to contain a UIntPtr**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.ReadUIntPtrBigEndian(source)
Arrange     source is too small to contain a UIntPtr.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitVector32.CreateMask` documents `InvalidOperationException` for this condition: **previous indicates the last bit flag in the BitVector32**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.BitVector32`.

```text
Operation   BitVector32.CreateMask(previous)
Arrange     previous indicates the last bit flag in the BitVector32.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BitArray.Or` documents `ArgumentException` for this condition: **value and the current BitArray do not have the same number of elements**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.BitArray`.

```text
Operation   BitArray.Or(value)
Arrange     value and the current BitArray do not have the same number of elements.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CollectionExtensions.CopyTo` documents `ArgumentException` for this condition: **The number of elements in the source List is greater than the number of elements that the destination span can contain**.

Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.CollectionExtensions`.

```text
Operation   CollectionExtensions.CopyTo(list, destination)
Arrange     The number of elements in the source List is greater than the number of elements that the destination span can contain.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SortedList.SetByIndex` documents `ArgumentOutOfRangeException` for this condition: **index is outside the range of valid indexes for the SortedList object**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.SortedList`.

```text
Operation   SortedList.SetByIndex(index, value)
Arrange     index is outside the range of valid indexes for the SortedList object.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ImmutableList.BinarySearch` documents `InvalidOperationException` for this condition: **comparer is null, and the default comparer cannot find a comparer implementation for type T**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableList`.

```text
Operation   ImmutableList.BinarySearch(index, count, item, comparer)
Arrange     comparer is null, and the default comparer cannot find a comparer implementation for type T.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.ReadInt64LittleEndian` documents `ArgumentOutOfRangeException` for this condition: **source is too small to contain an Int64**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.ReadInt64LittleEndian(source)
Arrange     source is too small to contain an Int64.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Expression.NotEqual` documents `InvalidOperationException` for this condition: **The inequality operator is not defined for left.Type and right.Type**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.NotEqual(left, right)
Arrange     The inequality operator is not defined for left.Type and right.Type.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Array.GetValue` documents `ArgumentOutOfRangeException` for this condition: **Any element in indices is outside the range of valid indexes for the corresponding dimension of the current Array**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.GetValue(indices)
Arrange     Any element in indices is outside the range of valid indexes for the corresponding dimension of the current Array.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`NameObjectCollectionBase.BaseGetAllValues` documents `ArgumentException` for this condition: **type is not a valid Type**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.NameObjectCollectionBase`.

```text
Operation   NameObjectCollectionBase.BaseGetAllValues(type)
Arrange     type is not a valid Type.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SortedList.Contains` documents `InvalidOperationException` for this condition: **The comparer throws an exception**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.SortedList`.

```text
Operation   SortedList.Contains(key)
Arrange     The comparer throws an exception.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ImmutableSortedDictionary.Add` documents `ArgumentException` for this condition: **The given key already exists in the dictionary but has a different value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableSortedDictionary`.

```text
Operation   ImmutableSortedDictionary.Add(key, value)
Arrange     The given key already exists in the dictionary but has a different value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ArrayBufferWriter.GetMemory` documents `ArgumentException` for this condition: **sizeHint is negative**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.ArrayBufferWriter`.

```text
Operation   ArrayBufferWriter.GetMemory(sizeHint)
Arrange     sizeHint is negative.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Expression.LessThanOrEqual` documents `InvalidOperationException` for this condition: **The "less than or equal" operator is not defined for left.Type and right.Type**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.LessThanOrEqual(left, right)
Arrange     The "less than or equal" operator is not defined for left.Type and right.Type.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ExpressionVisitor.VisitAndConvert` documents `InvalidOperationException` for this condition: **The visit method for one of the expressions returned a different type**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.ExpressionVisitor`.

```text
Operation   ExpressionVisitor.VisitAndConvert(nodes, callerName)
Arrange     The visit method for one of the expressions returned a different type.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Expression.ConvertChecked` documents `InvalidOperationException` for this condition: **No conversion operator is defined between expression.Type and type**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.ConvertChecked(expression, type)
Arrange     No conversion operator is defined between expression.Type and type.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.WriteInt64BigEndian` documents `ArgumentOutOfRangeException` for this condition: **destination is too small to contain an Int64**. Allocate exactly enough space for the encoded value. Repeat with one byte less, keeping the source unchanged. This checks capacity independently of the value being written.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteInt64BigEndian(destination, value)
Arrange     destination is too small to contain an Int64.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.ReadDoubleLittleEndian` documents `ArgumentOutOfRangeException` for this condition: **source is too small to contain a Double**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.ReadDoubleLittleEndian(source)
Arrange     source is too small to contain a Double.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [BinaryPrimitives.ReadDoubleLittleEndian overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives.readdoublelittleendian)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `BinaryPrimitives, ReadDoubleLittleEndian, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in BinaryPrimitives.ReadDoubleLittleEndian?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-027 --- Dictionary.EnsureCapacity

**question_id:** `case-fault-dn-memory-027`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Dictionary.EnsureCapacity(capacity)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> capacity is less than 0.

**Answer**

`Dictionary.EnsureCapacity` documents `ArgumentOutOfRangeException` for this condition: **capacity is less than 0**. Compare `capacity = 0` with `capacity = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.Dictionary`.

```text
Operation   Dictionary.EnsureCapacity(capacity)
Arrange     capacity is less than 0.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IProducerConsumerCollection.TryAdd` documents `ArgumentException` for this condition: **The item was invalid for this collection**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.IProducerConsumerCollection`.

```text
Operation   IProducerConsumerCollection.TryAdd(item)
Arrange     The item was invalid for this collection.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BlockingCollection.TryTake` documents `InvalidOperationException` for this condition: **The underlying collection was modified outside of this BlockingCollection instance**. Build two independent instances.

Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.BlockingCollection`.

```text
Operation   BlockingCollection.TryTake(item)
Arrange     The underlying collection was modified outside of this BlockingCollection instance.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`LinkedList.OnDeserialization` documents `SerializationException` for this condition: **The SerializationInfo object associated with the current LinkedList instance is invalid**. Run `LinkedList.OnDeserialization` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `SerializationException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.LinkedList`.

```text
Operation   LinkedList.OnDeserialization(sender)
Arrange     The SerializationInfo object associated with the current LinkedList instance is invalid.
Observe     SerializationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Enumerable.Sum` documents `OverflowException` for this condition: **The sum is larger than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Enumerable`.

```text
Operation   Enumerable.Sum(source)
Arrange     The sum is larger than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Expression.Lambda` documents `ArgumentException` for this condition: **parameters contains more than sixteen elements**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.Lambda(body, parameters)
Arrange     parameters contains more than sixteen elements.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Array.Resize` documents `ArgumentOutOfRangeException` for this condition: **newSize is less than zero**. Compare `newSize = 0` with `newSize = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.Resize(array, newSize)
Arrange     newSize is less than zero.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [Array.Resize overloads](https://learn.microsoft.com/en-us/dotnet/api/system.array.resize)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Array, Resize, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Array.Resize?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-035 --- Expression.AddChecked

**question_id:** `case-fault-dn-memory-035`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Expression.AddChecked(left, right)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The addition operator is not defined for left.Type and right.Type.

**Answer**

`Expression.AddChecked` documents `InvalidOperationException` for this condition: **The addition operator is not defined for left.Type and right.Type**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.AddChecked(left, right)
Arrange     The addition operator is not defined for left.Type and right.Type.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`OrderedDictionary.RemoveAt` documents `ArgumentOutOfRangeException` for this condition: **index is less than 0 or greater than or equal to Count**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.OrderedDictionary`.

```text
Operation   OrderedDictionary.RemoveAt(index)
Arrange     index is less than 0 or greater than or equal to Count.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Expression.Negate` documents `InvalidOperationException` for this condition: **The unary minus operator is not defined for expression.Type**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.Negate(expression)
Arrange     The unary minus operator is not defined for expression.Type.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ImmutableList.ItemRef` documents `ArgumentOutOfRangeException` for this condition: **index is negative or not less than Count**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableList`.

```text
Operation   ImmutableList.ItemRef(index)
Arrange     index is negative or not less than Count.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.WriteIntPtrLittleEndian` documents `ArgumentOutOfRangeException` for this condition: **destination is too small to contain a IntPtr**. Allocate exactly enough space for the encoded value. Repeat with one byte less, keeping the source unchanged. This checks capacity independently of the value being written.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteIntPtrLittleEndian(destination, value)
Arrange     destination is too small to contain a IntPtr.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ImmutableQueue.Dequeue` documents `InvalidOperationException` for this condition: **The stack is empty**. Compare an empty sequence with one containing a single zero. Zero supplies an actual element, whereas an empty sequence supplies no candidate at all.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableQueue`.

```text
Operation   ImmutableQueue.Dequeue(queue, value)
Arrange     The stack is empty.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ImmutableArrayExtensions.SingleOrDefault` documents `InvalidOperationException` for this condition: **immutableArray contains more than one element**. Start with exactly one matching element. Add a second match without changing the predicate. The second match makes a unique result impossible even when both values are equal.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.ImmutableArrayExtensions`.

```text
Operation   ImmutableArrayExtensions.SingleOrDefault(immutableArray)
Arrange     immutableArray contains more than one element.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [ImmutableArrayExtensions.SingleOrDefault overloads](https://learn.microsoft.com/en-us/dotnet/api/system.linq.immutablearrayextensions.singleordefault)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `ImmutableArrayExtensions, SingleOrDefault, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in ImmutableArrayExtensions.SingleOrDefault?
- Where would you handle InvalidOperationException if this happened inside a worker?

## case-fault-dn-memory-043 --- MemoryExtensions.AsSpan

**question_id:** `case-fault-dn-memory-043`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryExtensions.AsSpan(text, range)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> range's start index is greater than its end index.

**Answer**

`MemoryExtensions.AsSpan` documents `ArgumentOutOfRangeException` for this condition: **range's start index is greater than its end index**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.MemoryExtensions`.

```text
Operation   MemoryExtensions.AsSpan(text, range)
Arrange     range's start index is greater than its end index.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ArrayList.Sort` documents `InvalidOperationException` for this condition: **An error occurred while comparing two elements**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.Sort(index, count, comparer)
Arrange     An error occurred while comparing two elements.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.WriteUInt16LittleEndian` documents `ArgumentOutOfRangeException` for this condition: **destination is too small to contain a UInt16**. Allocate exactly enough space for the encoded value. Repeat with one byte less, keeping the source unchanged. This checks capacity independently of the value being written.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteUInt16LittleEndian(destination, value)
Arrange     destination is too small to contain a UInt16.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`BinaryPrimitives.WriteDoubleLittleEndian` documents `ArgumentOutOfRangeException` for this condition: **destination is too small to contain a Double**. Allocate exactly enough space for the encoded value. Repeat with one byte less, keeping the source unchanged. This checks capacity independently of the value being written.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Binary.BinaryPrimitives`.

```text
Operation   BinaryPrimitives.WriteDoubleLittleEndian(destination, value)
Arrange     destination is too small to contain a Double.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IDictionary.Add` documents `NotSupportedException` for this condition: **The IDictionary is read-only**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.IDictionary`.

```text
Operation   IDictionary.Add(key, value)
Arrange     The IDictionary is read-only.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Expression.Call` documents `ArgumentException` for this condition: **instance.Type is not assignable to the declaring type of the method represented by method**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Expressions.Expression`.

```text
Operation   Expression.Call(instance, method)
Arrange     instance.Type is not assignable to the declaring type of the method represented by method.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Array.CopyTo` documents `InvalidCastException` for this condition: **At least one element in the source Array cannot be cast to the type of destination array**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Array`.

```text
Operation   Array.CopyTo(array, index)
Arrange     At least one element in the source Array cannot be cast to the type of destination array.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`KeyCollection.CopyTo` documents `ArgumentOutOfRangeException` for this condition: **arrayIndex is less than 0**. Compare `arrayIndex = 0` with `arrayIndex = -1` while keeping the other arguments valid. Zero is the boundary here. Rejecting zero as well would change the contract.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ObjectModel.ReadOnlyDictionary.KeyCollection`.

```text
Operation   KeyCollection.CopyTo(array, arrayIndex)
Arrange     arrayIndex is less than 0.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ArrayList.GetRange` documents `ArgumentException` for this condition: **index and count do not denote a valid range of elements in the ArrayList**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.GetRange(index, count)
Arrange     index and count do not denote a valid range of elements in the ArrayList.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ArrayList.IndexOf` documents `ArgumentOutOfRangeException` for this condition: **startIndex is outside the range of valid indexes for the ArrayList**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.ArrayList`.

```text
Operation   ArrayList.IndexOf(value, startIndex)
Arrange     startIndex is outside the range of valid indexes for the ArrayList.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`List.IndexOf` documents `ArgumentOutOfRangeException` for this condition: **index is outside the range of valid indexes for the List**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.List`.

```text
Operation   List.IndexOf(item, index)
Arrange     index is outside the range of valid indexes for the List.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ConcurrentStack.PushRange` documents `ArgumentException` for this condition: **startIndex + count is greater than the length of items**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Concurrent.ConcurrentStack`.

```text
Operation   ConcurrentStack.PushRange(items, startIndex, count)
Arrange     startIndex + count is greater than the length of items.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Enumerable.Count` documents `OverflowException` for this condition: **The number of elements in source is larger than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Linq.Enumerable`.

```text
Operation   Enumerable.Count(source)
Arrange     The number of elements in source is larger than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`OrderedDictionary.Insert` documents `NotSupportedException` for this condition: **This collection is read-only**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Specialized.OrderedDictionary`.

```text
Operation   OrderedDictionary.Insert(index, key, value)
Arrange     This collection is read-only.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`List.RemoveRange` documents `ArgumentException` for this condition: **index and count do not denote a valid range of elements in the List**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.List`.

```text
Operation   List.RemoveRange(index, count)
Arrange     index and count do not denote a valid range of elements in the List.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`SequenceReader.Rewind` documents `ArgumentOutOfRangeException` for this condition: **count is negative or greater than Consumed**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.SequenceReader`.

```text
Operation   SequenceReader.Rewind(count)
Arrange     count is negative or greater than Consumed.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`OrderedDictionary.Add` documents `ArgumentException` for this condition: **An element with the same key already exists in the OrderedDictionary**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.OrderedDictionary`.

```text
Operation   OrderedDictionary.Add(key, value)
Arrange     An element with the same key already exists in the OrderedDictionary.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Hashtable.GetObjectData` documents `InvalidOperationException` for this condition: **The collection was modified**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Hashtable`.

```text
Operation   Hashtable.GetObjectData(info, context)
Arrange     The collection was modified.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`LinkedList.Remove` documents `InvalidOperationException` for this condition: **node is not in the current LinkedList**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Generic.LinkedList`.

```text
Operation   LinkedList.Remove(node)
Arrange     node is not in the current LinkedList.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Base64Url.GetMaxDecodedLength` documents `ArgumentOutOfRangeException` for this condition: **The specified base64Length is less than 0**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Text.Base64Url`.

```text
Operation   Base64Url.GetMaxDecodedLength(base64Length)
Arrange     The specified base64Length is less than 0.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Base64.GetMaxEncodedToUtf8Length` documents `ArgumentOutOfRangeException` for this condition: **length is less than 0 or larger than 1610612733 (since encode inflates the data by 4/3)**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Buffers.Text.Base64`.

```text
Operation   Base64.GetMaxEncodedToUtf8Length(length)
Arrange     length is less than 0 or larger than 1610612733 (since encode inflates the data by 4/3).
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [Base64.GetMaxEncodedToUtf8Length overloads](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.text.base64.getmaxencodedtoutf8length)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Base64, GetMaxEncodedToUtf8Length, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Base64.GetMaxEncodedToUtf8Length?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-memory-066 --- Builder.Remove

**question_id:** `case-fault-dn-memory-066`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Builder.Remove(item)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The set is read-only.

**Answer**

`Builder.Remove` documents `NotSupportedException` for this condition: **The set is read-only**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableHashSet.Builder`.

```text
Operation   Builder.Remove(item)
Arrange     The set is read-only.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MemoryExtensions.Sort` documents `InvalidOperationException` for this condition: **comparer is null, and one or more elements in keys do not implement the IComparable interface**. Build two independent instances.

Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.MemoryExtensions`.

```text
Operation   MemoryExtensions.Sort(keys, items, comparer)
Arrange     comparer is null, and one or more elements in keys do not implement the IComparable interface.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Builder.BinarySearch` documents `ArgumentException` for this condition: **index and count do not denote a valid range in the List**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Collections.Immutable.ImmutableList.Builder`.

```text
Operation   Builder.BinarySearch(index, count, item, comparer)
Arrange     index and count do not denote a valid range in the List.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [Builder.BinarySearch overloads](https://learn.microsoft.com/en-us/dotnet/api/system.collections.immutable.immutablelist-1.builder.binarysearch)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Builder, BinarySearch, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Builder.BinarySearch?
- Where would you handle ArgumentException if this happened inside a worker?

## case-fault-dn-memory-070 --- MemoryExtensions.ToLowerInvariant

**question_id:** `case-fault-dn-memory-070`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `MemoryExtensions.ToLowerInvariant(source, destination)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> The source and destination buffers overlap.

**Answer**

`MemoryExtensions.ToLowerInvariant` documents `InvalidOperationException` for this condition: **The source and destination buffers overlap**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.MemoryExtensions`.

```text
Operation   MemoryExtensions.ToLowerInvariant(source, destination)
Arrange     The source and destination buffers overlap.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [MemoryExtensions.ToLowerInvariant overloads](https://learn.microsoft.com/en-us/dotnet/api/system.memoryextensions.tolowerinvariant)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `MemoryExtensions, ToLowerInvariant, InvalidOperationException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in MemoryExtensions.ToLowerInvariant?
- Where would you handle InvalidOperationException if this happened inside a worker?


## case-fault-dn-memory-incident-01 --- A pooled response leaks trailing bytes

**question_id:** `case-fault-dn-memory-incident-01`\
**topic_id:** `case-fault-dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A pooled response leaks trailing bytes. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await output.WriteAsync(rented,ct);
```

**Answer**

**What happens.** `ArrayPool<byte>.Shared.Rent(n)` returns an array of *at least* n bytes, often larger (rounded up to a power of two), and it is not cleared. Writing the whole `rented` array sends the valid response followed by leftover bytes from whatever used the buffer before. That corrupts the response and can leak another request's data.

**Fix.** Track how many bytes you actually wrote and send only that slice: `output.WriteAsync(rented.AsMemory(0, written), ct)`. Return the array in a `finally` *after* the write completes, and never use it after returning it.

**Watch for.** Returning the buffer while an async write still uses it is a use-after-free bug. Pass `clearArray: true` to `Return` when buffers hold sensitive data. Never rely on `rented.Length`. The regression test: rent a buffer, fill it with a marker byte, return it, then run the handler and assert the output length equals the payload length and contains no marker bytes.

**Real-world example** — corrected fragment

```csharp
await output.WriteAsync(rented.AsMemory(0,written),ct);
```

**Regression check** — Prefill the unused tail with a marker and verify it never appears. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ArrayPool<T>.Rent](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.arraypool-1.rent)

**Keywords:** `Collections and buffers - failure analysis, scenario, trailing, bytes`

**Follow-ups:**

- What changes if the pool reuses sensitive data?
- What would a caller relying on the previous behavior need to change?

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

`ConstraintCollection.Remove` documents `ArgumentException` for this condition: **The constraint does not belong to the collection**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.ConstraintCollection`.

```text
Operation   ConstraintCollection.Remove(constraint)
Arrange     The constraint does not belong to the collection.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetProviderSpecificValues` documents `InvalidOperationException` for this condition: **An attempt was made to read or access a column in a closed DataTableReader**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetProviderSpecificValues(values)
Arrange     An attempt was made to read or access a column in a closed DataTableReader.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbDataReader.GetInt16` documents `InvalidCastException` for this condition: **The specified cast is not valid**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataReader`.

```text
Operation   DbDataReader.GetInt16(ordinal)
Arrange     The specified cast is not valid.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IDataRecord.IsDBNull` documents `IndexOutOfRangeException` for this condition: **The index passed was outside the range of 0 through FieldCount**. Use a nonempty zero-based sequence of length three. Index 2 selects the last item and index 3 falls just outside it.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.IDataRecord`.

```text
Operation   IDataRecord.IsDBNull(i)
Arrange     The index passed was outside the range of 0 through FieldCount.
Observe     IndexOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbCommand.ExecuteDbDataReader` documents `ArgumentException` for this condition: **An invalid CommandBehavior value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbCommand`.

```text
Operation   DbCommand.ExecuteDbDataReader(behavior)
Arrange     An invalid CommandBehavior value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataReaderExtensions.GetValue` documents `IndexOutOfRangeException` for this condition: **The name specified is not a valid column name**. Use a nonempty zero-based sequence of length three. Index 2 selects the last item and index 3 falls just outside it.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataReaderExtensions`.

```text
Operation   DataReaderExtensions.GetValue(reader, name)
Arrange     The name specified is not a valid column name.
Observe     IndexOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableMapping.GetColumnMappingBySchemaAction` documents `InvalidOperationException` for this condition: **The mappingAction parameter was set to Error, and no mapping was specified**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DataTableMapping`.

```text
Operation   DataTableMapping.GetColumnMappingBySchemaAction(sourceColumn, mappingAction)
Arrange     The mappingAction parameter was set to Error, and no mapping was specified.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableExtensions.CopyToDataTable` documents `ArgumentException` for this condition: **The copied DataRow objects do not fit the schema of the destination DataTable**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableExtensions`.

```text
Operation   DataTableExtensions.CopyToDataTable(source, table, options)
Arrange     The copied DataRow objects do not fit the schema of the destination DataTable.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRow.GetParentRow` documents `RowNotInTableException` for this condition: **The row does not belong to the table**. Run `DataRow.GetParentRow` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `RowNotInTableException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRow`.

```text
Operation   DataRow.GetParentRow(relationName)
Arrange     The row does not belong to the table.
Observe     RowNotInTableException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ServiceProviderServiceExtensions.GetRequiredService` documents `InvalidOperationException` for this condition: **There is no service of type T**. Register one implementation for the requested type and resolve it from a fresh provider. A registration for a different interface does not satisfy this request.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.DependencyInjection.ServiceProviderServiceExtensions`.

```text
Operation   ServiceProviderServiceExtensions.GetRequiredService(provider)
Arrange     There is no service of type T.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbDataAdapter.Update` documents `DBConcurrencyException` for this condition: **An attempt to execute an INSERT, UPDATE, or DELETE statement resulted in zero records affected**. Run `DbDataAdapter.Update` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `DBConcurrencyException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataAdapter`.

```text
Operation   DbDataAdapter.Update(dataTable)
Arrange     An attempt to execute an INSERT, UPDATE, or DELETE statement resulted in zero records affected.
Observe     DBConcurrencyException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataColumnCollection.Remove` documents `ArgumentException` for this condition: **The collection does not have a column with the specified name**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataColumnCollection`.

```text
Operation   DataColumnCollection.Remove(name)
Arrange     The collection does not have a column with the specified name.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRowCollection.Add` documents `ConstraintException` for this condition: **Adding the row invalidates a constraint**. Run `DataRowCollection.Add` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `ConstraintException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRowCollection`.

```text
Operation   DataRowCollection.Add(values)
Arrange     Adding the row invalidates a constraint.
Observe     ConstraintException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`OptionsManager.Get` documents `MissingMethodException` for this condition: **The TOptions does not have a public parameterless constructor or TOptions is abstract**. Run `OptionsManager.Get` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `MissingMethodException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Options.OptionsManager`.

```text
Operation   OptionsManager.Get(name)
Arrange     The TOptions does not have a public parameterless constructor or TOptions is abstract.
Observe     MissingMethodException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataColumnCollection.RemoveAt` documents `ArgumentException` for this condition: **The collection does not have a column at the specified index**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataColumnCollection`.

```text
Operation   DataColumnCollection.RemoveAt(index)
Arrange     The collection does not have a column at the specified index.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataColumnCollection.Add` documents `DuplicateNameException` for this condition: **The collection already has a column with the specified name. (The comparison is not case-sensitive.)**. Register a fresh name first. Then repeat with an existing name in the same collection so duplicate detection is the only changed variable.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataColumnCollection`.

```text
Operation   DataColumnCollection.Add(columnName)
Arrange     The collection already has a column with the specified name. (The comparison is not case-sensitive.)
Observe     DuplicateNameException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StringSegment.AsSpan` documents `ArgumentOutOfRangeException` for this condition: **start or length is less than zero, or start + length is greater than Length**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Primitives.StringSegment`.

```text
Operation   StringSegment.AsSpan(start, length)
Arrange     start or length is less than zero, or start + length is greater than Length.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService` documents `InvalidOperationException` for this condition: **There is no service of type serviceType**. Register one implementation for the requested type and resolve it from a fresh provider. A registration for a different interface does not satisfy this request.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.DependencyInjection.ServiceProviderKeyedServiceExtensions`.

```text
Operation   ServiceProviderKeyedServiceExtensions.GetRequiredKeyedService(provider, serviceType, serviceKey)
Arrange     There is no service of type serviceType.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetDecimal` documents `InvalidCastException` for this condition: **The specified column does not contain a Decimal value**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetDecimal(ordinal)
Arrange     The specified column does not contain a Decimal value.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRelationCollection.AddCore` documents `DuplicateNameException` for this condition: **The collection already has a relation with the same name. (The comparison is not case sensitive.)**. Register a fresh name first. Then repeat with an existing name in the same collection so duplicate detection is the only changed variable.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRelationCollection`.

```text
Operation   DataRelationCollection.AddCore(relation)
Arrange     The collection already has a relation with the same name. (The comparison is not case sensitive.)
Observe     DuplicateNameException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetDateTime` documents `InvalidCastException` for this condition: **The specified column does not contain a DateTime value**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetDateTime(ordinal)
Arrange     The specified column does not contain a DateTime value.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRelationCollection.Add` documents `InvalidConstraintException` for this condition: **The relation has entered an invalid state since it was created**. Run `DataRelationCollection.Add` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `InvalidConstraintException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRelationCollection`.

```text
Operation   DataRelationCollection.Add(name, parentColumns, childColumns)
Arrange     The relation has entered an invalid state since it was created.
Observe     InvalidConstraintException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataColumnMappingCollection.RemoveAt` documents `IndexOutOfRangeException` for this condition: **There is no DataColumnMapping object with the specified source column name**. Use a nonempty zero-based sequence of length three. Index 2 selects the last item and index 3 falls just outside it.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DataColumnMappingCollection`.

```text
Operation   DataColumnMappingCollection.RemoveAt(sourceColumn)
Arrange     There is no DataColumnMapping object with the specified source column name.
Observe     IndexOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbConnectionStringBuilder.Remove` documents `NotSupportedException` for this condition: **The DbConnectionStringBuilder is read-only, or the DbConnectionStringBuilder has a fixed size**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbConnectionStringBuilder`.

```text
Operation   DbConnectionStringBuilder.Remove(keyword)
Arrange     The DbConnectionStringBuilder is read-only, or the DbConnectionStringBuilder has a fixed size.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbConnection.GetSchema` documents `ArgumentException` for this condition: **collectionName is specified as null**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbConnection`.

```text
Operation   DbConnection.GetSchema(collectionName)
Arrange     collectionName is specified as null.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbDataAdapter.GetBatchedParameter` documents `NotSupportedException` for this condition: **The adapter does not support batches**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataAdapter`.

```text
Operation   DbDataAdapter.GetBatchedParameter(commandIdentifier, parameterIndex)
Arrange     The adapter does not support batches.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StringSegment.Subsegment` documents `ArgumentOutOfRangeException` for this condition: **offset or length is less than zero, or offset + length is greater than Length**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Primitives.StringSegment`.

```text
Operation   StringSegment.Subsegment(offset, length)
Arrange     offset or length is less than zero, or offset + length is greater than Length.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbDataReader.GetFieldValue` documents `InvalidCastException` for this condition: **The value returned by the database doesn't match or cannot be cast to T**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataReader`.

```text
Operation   DbDataReader.GetFieldValue(ordinal)
Arrange     The value returned by the database doesn't match or cannot be cast to T.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataColumnMappingCollection.Add` documents `InvalidCastException` for this condition: **The object passed in was not a DataColumnMapping object**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DataColumnMappingCollection`.

```text
Operation   DataColumnMappingCollection.Add(value)
Arrange     The object passed in was not a DataColumnMapping object.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetFloat` documents `InvalidCastException` for this condition: **The specified column does not contain a single-precision floating point number**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetFloat(ordinal)
Arrange     The specified column does not contain a single-precision floating point number.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRelationCollection.Remove` documents `IndexOutOfRangeException` for this condition: **The collection does not have a relation with the specified name**. Use a nonempty zero-based sequence of length three. Index 2 selects the last item and index 3 falls just outside it.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRelationCollection`.

```text
Operation   DataRelationCollection.Remove(name)
Arrange     The collection does not have a relation with the specified name.
Observe     IndexOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetInt64` documents `InvalidCastException` for this condition: **The specified column does not contain a 64-bit signed integer value**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetInt64(ordinal)
Arrange     The specified column does not contain a 64-bit signed integer value.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UserSecretsConfigurationExtensions.AddUserSecrets` documents `InvalidOperationException` for this condition: **optional is false and the assembly containing T does not have a valid UserSecretsIdAttribute**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `Microsoft.Extensions.Configuration.UserSecretsConfigurationExtensions`.

```text
Operation   UserSecretsConfigurationExtensions.AddUserSecrets(configuration, optional, reloadOnChange)
Arrange     optional is false and the assembly containing T does not have a valid UserSecretsIdAttribute.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRowCollection.InsertAt` documents `IndexOutOfRangeException` for this condition: **The pos is less than 0**. Use a nonempty zero-based sequence of length three. Index 2 selects the last item and index 3 falls just outside it.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRowCollection`.

```text
Operation   DataRowCollection.InsertAt(row, pos)
Arrange     The pos is less than 0.
Observe     IndexOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataRowCollection.Contains` documents `MissingPrimaryKeyException` for this condition: **The table does not have a primary key**. Run `DataRowCollection.Contains` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `MissingPrimaryKeyException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataRowCollection`.

```text
Operation   DataRowCollection.Contains(keys)
Arrange     The table does not have a primary key.
Observe     MissingPrimaryKeyException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbDataReader.IsDBNull` documents `IndexOutOfRangeException` for this condition: **The column index is out of range**. Use a nonempty zero-based sequence of length three. Index 2 selects the last item and index 3 falls just outside it.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataReader`.

```text
Operation   DbDataReader.IsDBNull(ordinal)
Arrange     The column index is out of range.
Observe     IndexOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`EnumerableRowCollectionExtensions.Cast` documents `InvalidCastException` for this condition: **An element in the sequence cannot be cast to type TResult**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.EnumerableRowCollectionExtensions`.

```text
Operation   EnumerableRowCollectionExtensions.Cast(source)
Arrange     An element in the sequence cannot be cast to type TResult.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetGuid` documents `InvalidCastException` for this condition: **The specified column does not contain a GUID**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetGuid(ordinal)
Arrange     The specified column does not contain a GUID.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DbDataAdapter.FillSchema` documents `ArgumentException` for this condition: **A source table from which to get the schema could not be found**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.Common.DbDataAdapter`.

```text
Operation   DbDataAdapter.FillSchema(dataSet, schemaType, srcTable)
Arrange     A source table from which to get the schema could not be found.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DataTableReader.GetInt16` documents `InvalidCastException` for this condition: **The specified column does not contain a 16-bit signed integer**. Supply an instance assignable to the destination type. A cast checks type compatibility, so two values that print the same way can behave differently.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Data.DataTableReader`.

```text
Operation   DataTableReader.GetInt16(ordinal)
Arrange     The specified column does not contain a 16-bit signed integer.
Observe     InvalidCastException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [DataTableReader.GetInt16 overloads](https://learn.microsoft.com/en-us/dotnet/api/system.data.datatablereader.getint16)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `DataTableReader, GetInt16, InvalidCastException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in DataTableReader.GetInt16?
- Where would you handle InvalidCastException if this happened inside a worker?


## case-fault-lab-conditional-incident-01 --- A conditional update returns success after a conflict

**question_id:** `case-fault-lab-conditional-incident-01`\
**topic_id:** `case-fault-lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A conditional update returns success after a conflict. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await SaveIfVersionMatches(dto); return Results.Ok();
```

**Answer**

**What happens.** `SaveIfVersionMatches` performs an atomic compare-and-update (for example `UPDATE ... WHERE Id = @id AND Version = @version`) and returns `false` when another writer changed the row first. The endpoint ignores the result and returns 200, so the client believes its change was saved while it was rejected. The user's edit is lost silently.

**Fix.** Use the result: return 200 (or 204) when it succeeded, and `412 Precondition Failed` when the `If-Match` version didn't match, so the client can reload and merge. Return 404 if the row no longer exists, which you can tell from a separate check or affected-row semantics.

**Watch for.** With EF Core, the equivalent is a concurrency token and catching `DbUpdateConcurrencyException`. Return the current ETag in responses so clients have a version to send back. Use 409 instead of 412 only if the version comes in the body rather than an `If-Match` header. The regression test: save twice with the same original version and assert 200 then 412, and that the stored data is the first write.

**Real-world example** — corrected fragment

```csharp
return await SaveIfVersionMatches(dto) ? Results.Ok() : Results.StatusCode(412);
```

**Regression check** — Replay an obsolete version and assert unchanged data. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [412 Precondition Failed](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/412)
- [Handling concurrency conflicts (EF Core)](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)

**Keywords:** `Service and data contracts - failure analysis, scenario, after, conflict`

**Follow-ups:**

- What changes if the resource was deleted after reading?
- What would a caller relying on the previous behavior need to change?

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

`AssemblyLoadContext.LoadFromNativeImagePath` documents `BadImageFormatException` for this condition: **The assemblyPath argument is not a valid assembly**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.LoadFromNativeImagePath(nativeImagePath, assemblyPath)
Arrange     The assemblyPath argument is not a valid assembly.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Type.GetTypeFromHandle` documents `TargetInvocationException` for this condition: **A class initializer is invoked and throws an exception**. Invoke a method that returns normally through the same reflection path. For the failing method inspect InnerException to separate a target failure from argument binding.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Type`.

```text
Operation   Type.GetTypeFromHandle(handle)
Arrange     A class initializer is invoked and throws an exception.
Observe     TargetInvocationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Module.ResolveMember` documents `ArgumentOutOfRangeException` for this condition: **metadataToken is not a valid token in the scope of the current module**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Module`.

```text
Operation   Module.ResolveMember(metadataToken)
Arrange     metadataToken is not a valid token in the scope of the current module.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Assembly.GetSatelliteAssembly` documents `BadImageFormatException` for this condition: **The satellite assembly is not a valid assembly**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.GetSatelliteAssembly(culture)
Arrange     The satellite assembly is not a valid assembly.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IReflect.GetMethod` documents `AmbiguousMatchException` for this condition: **The object implements multiple methods with the same name**. Narrow the lookup to one matching member using its exact signature. Multiple matches and no matches are different outcomes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.IReflect`.

```text
Operation   IReflect.GetMethod(name, bindingAttr)
Arrange     The object implements multiple methods with the same name.
Observe     AmbiguousMatchException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ParameterInfo.GetRealObject` documents `SerializationException` for this condition: **The parameter's position in the parameter list of its associated member is not valid for that member's type**.

Run `ParameterInfo.GetRealObject` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `SerializationException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ParameterInfo`.

```text
Operation   ParameterInfo.GetRealObject(context)
Arrange     The parameter's position in the parameter list of its associated member is not valid for that member's type.
Observe     SerializationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Assembly.GetType` documents `BadImageFormatException` for this condition: **name requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.GetType(name)
Arrange     name requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Binder.BindToField` documents `MissingFieldException` for this condition: **For the default binder, bindingAttr includes SetField, and match contains no fields that can accept value**.

Run `Binder.BindToField` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `MissingFieldException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Binder`.

```text
Operation   Binder.BindToField(bindingAttr, match, value, culture)
Arrange     For the default binder, bindingAttr includes SetField, and match contains no fields that can accept value.
Observe     MissingFieldException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [Binder.BindToField overloads](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.binder.bindtofield)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Binder, BindToField, MissingFieldException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in Binder.BindToField?
- Where would you handle MissingFieldException if this happened inside a worker?

## case-fault-dn-runtime-010 --- Module.FindTypes

**question_id:** `case-fault-dn-runtime-010`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 10 regression test exercises `Module.FindTypes(filter, filterCriteria)` (parameter names shown). Predict the documented exception for this case and describe a control test. Assume other preconditions hold.

> One or more classes in a module could not be loaded.

**Answer**

`Module.FindTypes` documents `ReflectionTypeLoadException` for this condition: **One or more classes in a module could not be loaded**. Run `Module.FindTypes` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `ReflectionTypeLoadException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Module`.

```text
Operation   Module.FindTypes(filter, filterCriteria)
Arrange     One or more classes in a module could not be loaded.
Observe     ReflectionTypeLoadException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`GC.GetGeneration` documents `ArgumentException` for this condition: **Garbage collection has already been performed on wo**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.GC`.

```text
Operation   GC.GetGeneration(wo)
Arrange     Garbage collection has already been performed on wo.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CustomAttributeExtensions.IsDefined` documents `ArgumentException` for this condition: **attributeType is not derived from Attribute**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.CustomAttributeExtensions`.

```text
Operation   CustomAttributeExtensions.IsDefined(element, attributeType)
Arrange     attributeType is not derived from Attribute.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

Do not hard-code `PathTooLongException`. On .NET 10 under Linux, a 5,000-character file name passed to `Assembly.UnsafeLoadFrom` surfaces as `FileLoadException` (observed): the loader wraps the OS failure instead of pre-validating length.

The documented `PathTooLongException` comes from Windows-era path validation; on Windows, modern .NET also accepts paths beyond 260 characters when the OS long-path setting is enabled, so the limit itself is environment-dependent.

Treat "path too long" as one cause of a load failure and assert on the broader `IOException` family (`FileLoadException` and `PathTooLongException` both derive from it) unless the test is pinned to one OS.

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

`Pointer.Box` documents `ArgumentException` for this condition: **type is not a pointer**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Pointer`.

```text
Operation   Pointer.Box(ptr, type)
Arrange     type is not a pointer.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Process.GetProcessById` documents `ArgumentException` for this condition: **The process specified by the processId parameter is not running. The identifier might be expired**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.Process`.

```text
Operation   Process.GetProcessById(processId)
Arrange     The process specified by the processId parameter is not running. The identifier might be expired.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`AssemblyLoadContext.LoadFromStream` documents `BadImageFormatException` for this condition: **assembly is not a valid assembly**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.LoadFromStream(assembly)
Arrange     assembly is not a valid assembly.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CounterSet.CreateCounterSetInstance` documents `InvalidOperationException` for this condition: **You must add counters to the counter set before creating an instance of the counter set**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.PerformanceData.CounterSet`.

```text
Operation   CounterSet.CreateCounterSetInstance(instanceName)
Arrange     You must add counters to the counter set before creating an instance of the counter set.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Type.GetTypeArray` documents `TargetInvocationException` for this condition: **The class initializers are invoked and at least one throws an exception**. Invoke a method that returns normally through the same reflection path. For the failing method inspect InnerException to separate a target failure from argument binding.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Type`.

```text
Operation   Type.GetTypeArray(args)
Arrange     The class initializers are invoked and at least one throws an exception.
Observe     TargetInvocationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Assembly.Load` documents `BadImageFormatException` for this condition: **assemblyString is not a valid assembly for the currently loaded runtime**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.Load(assemblyString)
Arrange     assemblyString is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Assembly.GetModule` documents `BadImageFormatException` for this condition: **name is not a valid assembly**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.GetModule(name)
Arrange     name is not a valid assembly.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ICustomAttributeProvider.GetCustomAttributes` documents `TypeLoadException` for this condition: **The custom attribute type cannot be loaded**. Run `ICustomAttributeProvider.GetCustomAttributes` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `TypeLoadException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ICustomAttributeProvider`.

```text
Operation   ICustomAttributeProvider.GetCustomAttributes(attributeType, inherit)
Arrange     The custom attribute type cannot be loaded.
Observe     TypeLoadException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Assembly.CreateInstance` documents `BadImageFormatException` for this condition: **typeName requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.Assembly`.

```text
Operation   Assembly.CreateInstance(typeName)
Arrange     typeName requires a dependent assembly, but the file is not a valid assembly for the currently loaded runtime.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`AssemblyLoadContext.LoadUnmanagedDllFromPath` documents `BadImageFormatException` for this condition: **The library is not valid**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.LoadUnmanagedDllFromPath(unmanagedDllPath)
Arrange     The library is not valid.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

No. "Evidence" belongs to .NET Framework Code Access Security, which .NET Core and .NET 5+ do not implement, so a test cannot construct two evidence sets. `GetAssemblyName` also only reads metadata; it does not load the assembly into the current context.

On .NET 10 the realistic failures are `FileNotFoundException` for a missing file, `BadImageFormatException` for a file that is not a managed assembly (a text file gives "Image is too small", observed), and `ArgumentException` for an empty path.

Use it in plugin scanners to read name and version before deciding whether to load.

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

`AssemblyLoadContext.GetAssemblyName` documents `BadImageFormatException` for this condition: **The assembly is not a valid assembly**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Runtime.Loader.AssemblyLoadContext`.

```text
Operation   AssemblyLoadContext.GetAssemblyName(assemblyPath)
Arrange     The assembly is not a valid assembly.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`FieldInfo.SetValueDirect` documents `NotSupportedException` for this condition: **The caller requires the Common Language Specification (CLS) alternative, but called this method instead**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.FieldInfo`.

```text
Operation   FieldInfo.SetValueDirect(obj, value)
Arrange     The caller requires the Common Language Specification (CLS) alternative, but called this method instead.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

No exception. On .NET 10, calling `GetMethodInfo()` on a delegate that targets a private static method returns its `MethodInfo` normally (observed). Reflection metadata access is not restricted by C# accessibility in .NET Core: the `MemberAccessException` entry dates from partial-trust and Code Access Security in .NET Framework, which .NET Core does not implement.

Accessibility is a compile-time rule, not a security boundary, so never rely on `private` to hide a method from code running in the same process.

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

`GC.RegisterNoGCRegionCallback` documents `ArgumentOutOfRangeException` for this condition: **totalSize is less than or equal to 0**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.GC`.

```text
Operation   GC.RegisterNoGCRegionCallback(totalSize, callback)
Arrange     totalSize is less than or equal to 0.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`MethodInvoker.Invoke` documents `NotSupportedException` for this condition: **The calling convention or signature is not supported**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.MethodInvoker`.

```text
Operation   MethodInvoker.Invoke(obj)
Arrange     The calling convention or signature is not supported.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TypeDelegator.GetMemberWithSameMetadataDefinitionAs` documents `ArgumentException` for this condition: **member does not match a member on the current Type**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.TypeDelegator`.

```text
Operation   TypeDelegator.GetMemberWithSameMetadataDefinitionAs(member)
Arrange     member does not match a member on the current Type.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IReflect.GetProperty` documents `AmbiguousMatchException` for this condition: **The object implements multiple fields with the same name**. Narrow the lookup to one matching member using its exact signature. Multiple matches and no matches are different outcomes.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.IReflect`.

```text
Operation   IReflect.GetProperty(name, bindingAttr)
Arrange     The object implements multiple fields with the same name.
Observe     AmbiguousMatchException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ParameterInfo.IsDefined` documents `ArgumentException` for this condition: **attributeType is not a Type object supplied by the common language runtime**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ParameterInfo`.

```text
Operation   ParameterInfo.IsDefined(attributeType, inherit)
Arrange     attributeType is not a Type object supplied by the common language runtime.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Process.Start` documents `FileNotFoundException` for this condition: **The PATH environment variable has a string containing quotes**. Use an existing readable file in an existing directory. Remove only the file from a disposable copy to isolate a missing leaf from a missing parent.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.Process`.

```text
Operation   Process.Start(fileName)
Arrange     The PATH environment variable has a string containing quotes.
Observe     FileNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TraceSource.TraceData` documents `ObjectDisposedException` for this condition: **An attempt was made to trace an event during finalization**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.TraceSource`.

```text
Operation   TraceSource.TraceData(eventType, id, data)
Arrange     An attempt was made to trace an event during finalization.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`GC.RegisterForFullGCNotification` documents `ArgumentOutOfRangeException` for this condition: **maxGenerationThreshold or largeObjectHeapThreshold is not between 1 and 99**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.GC`.

```text
Operation   GC.RegisterForFullGCNotification(maxGenerationThreshold, largeObjectHeapThreshold)
Arrange     maxGenerationThreshold or largeObjectHeapThreshold is not between 1 and 99.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`FileVersionInfo.GetVersionInfo` documents `FileNotFoundException` for this condition: **The file specified cannot be found**. Use an existing readable file in an existing directory. Remove only the file from a disposable copy to isolate a missing leaf from a missing parent.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.FileVersionInfo`.

```text
Operation   FileVersionInfo.GetVersionInfo(fileName)
Arrange     The file specified cannot be found.
Observe     FileNotFoundException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ActivityContext.Parse` documents `ArgumentException` for this condition: **The trace parent is invalid**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.ActivityContext`.

```text
Operation   ActivityContext.Parse(traceParent, traceState)
Arrange     The trace parent is invalid.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Type.GetType` documents `BadImageFormatException` for this condition: **The assembly is not valid for the currently loaded runtime**. Use a known compatible managed image as the control. Keep the path readable so file access and image interpretation are tested separately.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Type`.

```text
Operation   Type.GetType(typeName)
Arrange     The assembly is not valid for the currently loaded runtime.
Observe     BadImageFormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`ConstructorInvoker.Invoke` documents `ArgumentException` for this condition: **The arguments do not match the signature of the invoked constructor**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Reflection.ConstructorInvoker`.

```text
Operation   ConstructorInvoker.Invoke(arguments)
Arrange     The arguments do not match the signature of the invoked constructor.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TagList.CopyTo` documents `ArgumentException` for this condition: **The number of elements in the source TagList is greater than the number of elements that the destination span**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Diagnostics.TagList`.

```text
Operation   TagList.CopyTo(tags)
Arrange     The number of elements in the source TagList is greater than the number of elements that the destination span.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [TagList.CopyTo overloads](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.taglist.copyto)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `TagList, CopyTo, ArgumentException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in TagList.CopyTo?
- Where would you handle ArgumentException if this happened inside a worker?


## case-fault-dn-runtime-incident-01 --- Reflection selects an ambiguous overload

**question_id:** `case-fault-dn-runtime-incident-01`\
**topic_id:** `case-fault-dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Reflection selects an ambiguous overload. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
type.GetMethod("Run")
```

**Answer**

**What happens.** `Type.GetMethod("Run")` throws `AmbiguousMatchException` when more than one public method is named `Run` (overloads, or a new overload added in a later library version). Code that worked yesterday breaks when someone adds `Run(string)`. If it doesn't throw, it might still pick a method you didn't intend.

**Fix.** Specify the signature: `type.GetMethod("Run", [typeof(int)])` (plus `BindingFlags` if needed), and fail with a clear message when it isn't found (`?? throw new MissingMethodException(type.FullName, "Run(int)")`). Cache the resulting `MethodInfo`, or better, create a delegate once, because reflection lookups are slow on hot paths.

**Watch for.** Prefer avoiding reflection: an interface, a generic constraint or a source generator gives compile-time checking and works with trimming and Native AOT. If you must use reflection in a trimmed app, annotate with `DynamicallyAccessedMembers`. The regression test: a type with `Run(int)` and `Run(string)`, and an assertion that the lookup returns the `int` overload.

**Real-world example** — corrected fragment

```text
type.GetMethod("Run",new[]{typeof(int)}) ?? throw new MissingMethodException()
```

**Regression check** — Add a string overload alongside the integer one. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Type.GetMethod](https://learn.microsoft.com/en-us/dotnet/api/system.type.getmethod)
- [AmbiguousMatchException](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.ambiguousmatchexception)

**Keywords:** `Runtime metadata - failure analysis, scenario, ambiguous, overload`

**Follow-ups:**

- What changes if the method is generic?
- What would a caller relying on the previous behavior need to change?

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

`JsonElement.Parse` documents `ArgumentException` for this condition: **options contains unsupported options**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonElement`.

```text
Operation   JsonElement.Parse(json, options)
Arrange     options contains unsupported options.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TimeZoneInfo.IsDaylightSavingTime` documents `ArgumentException` for this condition: **The Kind property of the dateTime value is Local and dateTime is an invalid time**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeZoneInfo`.

```text
Operation   TimeZoneInfo.IsDaylightSavingTime(dateTime)
Arrange     The Kind property of the dateTime value is Local and dateTime is an invalid time.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`String.Format` documents `FormatException` for this condition: **The index of a format item is greater than or equal to the number of supplied arguments**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.Format(provider, format, arg0, arg1, arg2)
Arrange     The index of a format item is greater than or equal to the number of supplied arguments.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`GregorianCalendar.ToFourDigitYear` documents `ArgumentOutOfRangeException` for this condition: **year is outside the range supported by the calendar**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.GregorianCalendar`.

```text
Operation   GregorianCalendar.ToFourDigitYear(year)
Arrange     year is outside the range supported by the calendar.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XNodeDocumentOrderComparer.Compare` documents `InvalidOperationException` for this condition: **The two nodes do not share a common ancestor**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.Linq.XNodeDocumentOrderComparer`.

```text
Operation   XNodeDocumentOrderComparer.Compare(x, y)
Arrange     The two nodes do not share a common ancestor.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TimeSpan.FromHours` documents `ArgumentOutOfRangeException` for this condition: **The parameters specify a TimeSpan value less than MinValue or greater than MaxValue**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeSpan`.

```text
Operation   TimeSpan.FromHours(hours)
Arrange     The parameters specify a TimeSpan value less than MinValue or greater than MaxValue
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`EncoderReplacementFallbackBuffer.Fallback` documents `ArgumentException` for this condition: **This method is called again before the GetNextChar method has read all the characters in the replacement fallback buffer**.

Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.EncoderReplacementFallbackBuffer`.

```text
Operation   EncoderReplacementFallbackBuffer.Fallback(charUnknown, index)
Arrange     This method is called again before the GetNextChar method has read all the characters in the replacement fallback buffer.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonElement.TryParseValue` documents `JsonException` for this condition: **A value could not be read from the reader**. Run `JsonElement.TryParseValue` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `JsonException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonElement`.

```text
Operation   JsonElement.TryParseValue(reader, element)
Arrange     A value could not be read from the reader.
Observe     JsonException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

Not on .NET 10. The condition needs a `Regex`-derived type produced by `Regex.CompileToAssembly`, and that method itself throws `PlatformNotSupportedException` on .NET Core and .NET 5+ ("This platform does not support writing compiled regular expressions to an assembly", observed on .NET 10).

Only assemblies compiled earlier on .NET Framework could carry such a type. The supported way to get ahead-of-time regex code is the `[GeneratedRegex]` source generator, whose generated runner supports the span-based APIs such as `IsMatch(ReadOnlySpan<char>)` and `EnumerateMatches`.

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

`HebrewCalendar.IsLeapMonth` documents `ArgumentOutOfRangeException` for this condition: **year, month, or era is outside the range supported by this calendar**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.IsLeapMonth(year, month, era)
Arrange     year, month, or era is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlConvert.ToDecimal` documents `OverflowException` for this condition: **s represents a number less than MinValue or greater than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlConvert`.

```text
Operation   XmlConvert.ToDecimal(s)
Arrange     s represents a number less than MinValue or greater than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DateTime.FromFileTime` documents `ArgumentOutOfRangeException` for this condition: **fileTime is less than 0 or represents a time greater than MaxValue**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.DateTime`.

```text
Operation   DateTime.FromFileTime(fileTime)
Arrange     fileTime is less than 0 or represents a time greater than MaxValue.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Utf8JsonWriter.WriteStringValue` documents `InvalidOperationException` for this condition: **Validation is enabled, and the write operation would produce invalid JSON**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonWriter`.

```text
Operation   Utf8JsonWriter.WriteStringValue(value)
Arrange     Validation is enabled, and the write operation would produce invalid JSON.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UmAlQuraCalendar.GetDaysInYear` documents `ArgumentOutOfRangeException` for this condition: **year or era is outside the range supported by the UmAlQuraCalendar class**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.UmAlQuraCalendar`.

```text
Operation   UmAlQuraCalendar.GetDaysInYear(year, era)
Arrange     year or era is outside the range supported by the UmAlQuraCalendar class.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlTextWriter.WriteEntityRef` documents `ArgumentException` for this condition: **The text would result in a non-well formed XML document or name is either null or String.Empty**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlTextWriter`.

```text
Operation   XmlTextWriter.WriteEntityRef(name)
Arrange     The text would result in a non-well formed XML document or name is either null or String.Empty.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XPathNavigator.CreateAttribute` documents `NotSupportedException` for this condition: **The XPathNavigator does not support editing**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XPath.XPathNavigator`.

```text
Operation   XPathNavigator.CreateAttribute(prefix, localName, namespaceURI, value)
Arrange     The XPathNavigator does not support editing.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`GregorianCalendar.AddYears` documents `ArgumentException` for this condition: **The resulting DateTime is outside the supported range**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.GregorianCalendar`.

```text
Operation   GregorianCalendar.AddYears(time, years)
Arrange     The resulting DateTime is outside the supported range.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XPathNavigator.Select` documents `XPathException` for this condition: **The XPath expression is not valid**. Run `XPathNavigator.Select` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `XPathException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XPath.XPathNavigator`.

```text
Operation   XPathNavigator.Select(expr)
Arrange     The XPath expression is not valid.
Observe     XPathException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`PersianCalendar.GetEra` documents `ArgumentOutOfRangeException` for this condition: **The time parameter represents a date less than MinSupportedDateTime or greater than MaxSupportedDateTime**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.PersianCalendar`.

```text
Operation   PersianCalendar.GetEra(time)
Arrange     The time parameter represents a date less than MinSupportedDateTime or greater than MaxSupportedDateTime.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlReader.ReadContentAs` documents `OverflowException` for this condition: **Read Decimal.MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadContentAs(returnType, namespaceResolver)
Arrange     Read Decimal.MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TimeOnly.ParseExact` documents `FormatException` for this condition: **s does not contain a valid string representation of a time**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeOnly`.

```text
Operation   TimeOnly.ParseExact(s, formats)
Arrange     s does not contain a valid string representation of a time.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonArray.Insert` documents `ArgumentOutOfRangeException` for this condition: **index is less than 0 or index is greater than Count**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Nodes.JsonArray`.

```text
Operation   JsonArray.Insert(index, item)
Arrange     index is less than 0 or index is greater than Count.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Calendar.AddWeeks` documents `ArgumentOutOfRangeException` for this condition: **weeks is outside the supported range of the DateTime return value**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.Calendar`.

```text
Operation   Calendar.AddWeeks(time, weeks)
Arrange     weeks is outside the supported range of the DateTime return value.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonProperty.WriteTo` documents `ObjectDisposedException` for this condition: **The parent JsonDocument has been disposed**. Run the operation while the owner is still alive. Dispose an equivalent instance before the second call. This isolates lifetime from the argument values.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonProperty`.

```text
Operation   JsonProperty.WriteTo(writer)
Arrange     The parent JsonDocument has been disposed.
Observe     ObjectDisposedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Utf8JsonReader.TryGetInt64` documents `InvalidOperationException` for this condition: **The JSON token value isn't a Number**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonReader`.

```text
Operation   Utf8JsonReader.TryGetInt64(value)
Arrange     The JSON token value isn't a Number.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`HebrewCalendar.GetYear` documents `ArgumentOutOfRangeException` for this condition: **time is outside the range supported by the current HebrewCalendar object**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.GetYear(time)
Arrange     time is outside the range supported by the current HebrewCalendar object.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`String.Replace` documents `ArgumentException` for this condition: **oldValue is the empty string ("")**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.Replace(oldValue, newValue)
Arrange     oldValue is the empty string ("").
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlWriter.WriteSurrogateCharEntity` documents `ArgumentException` for this condition: **An invalid surrogate character pair was passed**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteSurrogateCharEntity(lowChar, highChar)
Arrange     An invalid surrogate character pair was passed.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlReader.ReadElementContentAsFloat` documents `ArgumentException` for this condition: **The specified local name and namespace URI do not match that of the current element being read**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadElementContentAsFloat(localName, namespaceURI)
Arrange     The specified local name and namespace URI do not match that of the current element being read.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlSchemaValidator.AddSchema` documents `XmlSchemaException` for this condition: **The XmlSchema parameter is invalid**. Run `XmlSchemaValidator.AddSchema` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `XmlSchemaException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.Schema.XmlSchemaValidator`.

```text
Operation   XmlSchemaValidator.AddSchema(schema)
Arrange     The XmlSchema parameter is invalid.
Observe     XmlSchemaException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

It depends on the reader. With default `XmlReaderSettings` (`CheckCharacters = true`) the reader rejects `&#1;` while it is being read, so the test observes `XmlException` from the reader, not an exception from the writer.

The documented `ArgumentException` from `WriteNode` appears only when the reader passes the character through, for example with `CheckCharacters = false`; the writer, which checks characters by default, then throws `ArgumentException` ("hexadecimal value 0x01, is an invalid character").

Both outcomes were observed on .NET 10.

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

`HebrewCalendar.IsLeapDay` documents `ArgumentOutOfRangeException` for this condition: **year, month, day, or era is outside the range supported by this calendar**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.IsLeapDay(year, month, day, era)
Arrange     year, month, day, or era is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlReader.ReadToNextSibling` documents `ArgumentException` for this condition: **The parameter is an empty string**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadToNextSibling(name)
Arrange     The parameter is an empty string.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TimeSpan.Subtract` documents `OverflowException` for this condition: **The return value is less than MinValue or greater than MaxValue**. Choose a representable result, then cross the limit in the same direction. A correctly formatted value can still be too large for the destination type.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeSpan`.

```text
Operation   TimeSpan.Subtract(ts)
Arrange     The return value is less than MinValue or greater than MaxValue.
Observe     OverflowException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Utf8JsonWriter.WriteNull` documents `InvalidOperationException` for this condition: **Validation is enabled, and this method would result in writing invalid JSON**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonWriter`.

```text
Operation   Utf8JsonWriter.WriteNull(propertyName)
Arrange     Validation is enabled, and this method would result in writing invalid JSON.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DateOnly.Parse` documents `FormatException` for this condition: **s does not contain a valid string representation of a date**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.DateOnly`.

```text
Operation   DateOnly.Parse(s)
Arrange     s does not contain a valid string representation of a date.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlTextWriter.WriteStartDocument` documents `InvalidOperationException` for this condition: **This is not the first write method called after the constructor**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlTextWriter`.

```text
Operation   XmlTextWriter.WriteStartDocument(standalone)
Arrange     This is not the first write method called after the constructor.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlWriter.WriteName` documents `ArgumentException` for this condition: **name is not a valid XML name; or name is either null or String.Empty**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteName(name)
Arrange     name is not a valid XML name; or name is either null or String.Empty.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlReader.ReadContentAsBinHex` documents `NotSupportedException` for this condition: **The XmlReader implementation does not support this method**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlReader`.

```text
Operation   XmlReader.ReadContentAsBinHex(buffer, index, count)
Arrange     The XmlReader implementation does not support this method.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlWriter.WriteCharEntity` documents `ArgumentException` for this condition: **The character is in the surrogate pair character range, 0xd800 - 0xdfff**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteCharEntity(ch)
Arrange     The character is in the surrogate pair character range, 0xd800 - 0xdfff.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonArray.Create` documents `InvalidOperationException` for this condition: **The element is not a Array**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Nodes.JsonArray`.

```text
Operation   JsonArray.Create(element, options)
Arrange     The element is not a Array.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`HijriCalendar.GetDaysInYear` documents `ArgumentOutOfRangeException` for this condition: **year or era is outside the range supported by this calendar**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HijriCalendar`.

```text
Operation   HijriCalendar.GetDaysInYear(year, era)
Arrange     year or era is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Calendar.AddHours` documents `ArgumentOutOfRangeException` for this condition: **hours is outside the supported range of the DateTime return value**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.Calendar`.

```text
Operation   Calendar.AddHours(time, hours)
Arrange     hours is outside the supported range of the DateTime return value.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TimeZoneInfo.GetAmbiguousTimeOffsets` documents `ArgumentException` for this condition: **dateTimeOffset is not an ambiguous time**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeZoneInfo`.

```text
Operation   TimeZoneInfo.GetAmbiguousTimeOffsets(dateTimeOffset)
Arrange     dateTimeOffset is not an ambiguous time.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XslCompiledTransform.Transform` documents `XsltException` for this condition: **There was an error executing the XSLT transform**. Run `XslCompiledTransform.Transform` once with the documented preconditions satisfied. Capture any setup failure separately so it cannot be mistaken for the expected `XsltException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.Xsl.XslCompiledTransform`.

```text
Operation   XslCompiledTransform.Transform(input, arguments, results)
Arrange     There was an error executing the XSLT transform.
Observe     XsltException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DateTimeFormatInfo.SetAllDateTimePatterns` documents `InvalidOperationException` for this condition: **This DateTimeFormatInfo object is read-only**. Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.DateTimeFormatInfo`.

```text
Operation   DateTimeFormatInfo.SetAllDateTimePatterns(patterns, format)
Arrange     This DateTimeFormatInfo object is read-only.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TimeSpan.ToString` documents `FormatException` for this condition: **The format parameter is not recognized or is not supported**. Start with a known valid representation for the same format and culture. Change only one required part of the text so a range error cannot obscure the parsing failure.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.TimeSpan`.

```text
Operation   TimeSpan.ToString(format)
Arrange     The format parameter is not recognized or is not supported.
Observe     FormatException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UniqueId.TryGetGuid` documents `ArgumentException` for this condition: **buffer and offset provide less than 16 valid bytes**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.UniqueId`.

```text
Operation   UniqueId.TryGetGuid(buffer, offset)
Arrange     buffer and offset provide less than 16 valid bytes.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`IdnMapping.GetUnicode` documents `ArgumentException` for this condition: **ascii is invalid based on the AllowUnassigned and UseStd3AsciiRules properties, and the IDNA standard**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.IdnMapping`.

```text
Operation   IdnMapping.GetUnicode(ascii)
Arrange     ascii is invalid based on the AllowUnassigned and UseStd3AsciiRules properties, and the IDNA standard.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonSerializer.Deserialize` documents `InvalidOperationException` for this condition: **The GetTypeInfo method on the provided context did not return a compatible JsonTypeInfo for returnType**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonSerializer`.

```text
Operation   JsonSerializer.Deserialize(reader, returnType, context)
Arrange     The GetTypeInfo method on the provided context did not return a compatible JsonTypeInfo for returnType.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`HebrewCalendar.GetMonthsInYear` documents `ArgumentOutOfRangeException` for this condition: **year or era is outside the range supported by the current HebrewCalendar object**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.HebrewCalendar`.

```text
Operation   HebrewCalendar.GetMonthsInYear(year, era)
Arrange     year or era is outside the range supported by the current HebrewCalendar object.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`KoreanCalendar.AddYears` documents `ArgumentOutOfRangeException` for this condition: **years or time is out of range**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.KoreanCalendar`.

```text
Operation   KoreanCalendar.AddYears(time, years)
Arrange     years or time is out of range.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`EastAsianLunisolarCalendar.ToFourDigitYear` documents `ArgumentOutOfRangeException` for this condition: **year is outside the range supported by this calendar**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.EastAsianLunisolarCalendar`.

```text
Operation   EastAsianLunisolarCalendar.ToFourDigitYear(year)
Arrange     year is outside the range supported by this calendar.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Char.ConvertToUtf32` documents `ArgumentOutOfRangeException` for this condition: **index is not a position within s**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Char`.

```text
Operation   Char.ConvertToUtf32(s, index)
Arrange     index is not a position within s.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JapaneseCalendar.GetLeapMonth` documents `ArgumentOutOfRangeException` for this condition: **year or era is outside the range supported by the JapaneseCalendar type**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.JapaneseCalendar`.

```text
Operation   JapaneseCalendar.GetLeapMonth(year, era)
Arrange     year or era is outside the range supported by the JapaneseCalendar type.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`GroupCollection.CopyTo` documents `ArgumentException` for this condition: **The length of array - arrayIndex is less than the group collection count**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.RegularExpressions.GroupCollection`.

```text
Operation   GroupCollection.CopyTo(array, arrayIndex)
Arrange     The length of array - arrayIndex is less than the group collection count.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Char.CompareTo` documents `ArgumentException` for this condition: **value is not a Char object**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Char`.

```text
Operation   Char.CompareTo(value)
Arrange     value is not a Char object.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UmAlQuraCalendar.IsLeapDay` documents `ArgumentOutOfRangeException` for this condition: **year, month, day, or era is outside the range supported by the UmAlQuraCalendar class**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.UmAlQuraCalendar`.

```text
Operation   UmAlQuraCalendar.IsLeapDay(year, month, day, era)
Arrange     year, month, day, or era is outside the range supported by the UmAlQuraCalendar class.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlDictionaryWriter.StartCanonicalization` documents `NotSupportedException` for this condition: **Method is not implemented yet**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlDictionaryWriter`.

```text
Operation   XmlDictionaryWriter.StartCanonicalization(stream, includeComments, inclusivePrefixes)
Arrange     Method is not implemented yet.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Regex.IsMatch` documents `RegexMatchTimeoutException` for this condition: **A time-out occurred. For more information about time-outs, see the Remarks section**. Run `Regex.IsMatch` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `RegexMatchTimeoutException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.RegularExpressions.Regex`.

```text
Operation   Regex.IsMatch(input)
Arrange     A time-out occurred. For more information about time-outs, see the Remarks section.
Observe     RegexMatchTimeoutException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`String.Substring` documents `ArgumentOutOfRangeException` for this condition: **startIndex is less than zero or greater than the length of this instance**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.Substring(startIndex)
Arrange     startIndex is less than zero or greater than the length of this instance.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Regex.Unescape` documents `ArgumentException` for this condition: **str includes an unrecognized escape sequence**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.RegularExpressions.Regex`.

```text
Operation   Regex.Unescape(str)
Arrange     str includes an unrecognized escape sequence.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlElement.SetAttribute` documents `ArgumentException` for this condition: **The node is read-only**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlElement`.

```text
Operation   XmlElement.SetAttribute(name, value)
Arrange     The node is read-only.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlWriter.WriteCData` documents `ArgumentException` for this condition: **The text would result in a non-well formed XML document**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteCData(text)
Arrange     The text would result in a non-well formed XML document.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XPathExpression.SetContext` documents `XPathException` for this condition: **The XmlNamespaceManager object parameter is not derived from the XmlNamespaceManager class**. Run `XPathExpression.SetContext` once with the documented preconditions satisfied.

Capture any setup failure separately so it cannot be mistaken for the expected `XPathException` from the operation itself.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XPath.XPathExpression`.

```text
Operation   XPathExpression.SetContext(nsManager)
Arrange     The XmlNamespaceManager object parameter is not derived from the XmlNamespaceManager class.
Observe     XPathException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Rune.EncodeToUtf16` documents `ArgumentException` for this condition: **destination is not large enough to hold the output**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Rune`.

```text
Operation   Rune.EncodeToUtf16(destination)
Arrange     destination is not large enough to hold the output.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`String.EndsWith` documents `ArgumentException` for this condition: **comparisonType is not a StringComparison value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.EndsWith(value, comparisonType)
Arrange     comparisonType is not a StringComparison value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`PersianCalendar.ToFourDigitYear` documents `ArgumentOutOfRangeException` for this condition: **year is less than 0 or greater than 9378**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.PersianCalendar`.

```text
Operation   PersianCalendar.ToFourDigitYear(year)
Arrange     year is less than 0 or greater than 9378.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DateTimeFormatInfo.GetAbbreviatedMonthName` documents `ArgumentOutOfRangeException` for this condition: **month is less than 1 or greater than 13**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.DateTimeFormatInfo`.

```text
Operation   DateTimeFormatInfo.GetAbbreviatedMonthName(month)
Arrange     month is less than 1 or greater than 13.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlAttribute.RemoveChild` documents `ArgumentException` for this condition: **The oldChild is not a child of this node. Or this node is read-only**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlAttribute`.

```text
Operation   XmlAttribute.RemoveChild(oldChild)
Arrange     The oldChild is not a child of this node. Or this node is read-only.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`String.LastIndexOf` documents `ArgumentException` for this condition: **comparisonType is not a valid StringComparison value**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.String`.

```text
Operation   String.LastIndexOf(value, comparisonType)
Arrange     comparisonType is not a valid StringComparison value.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`StringBuilder.Remove` documents `ArgumentOutOfRangeException` for this condition: **If startIndex or length is less than zero, or startIndex + length is greater than the length of this instance**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.StringBuilder`.

```text
Operation   StringBuilder.Remove(startIndex, length)
Arrange     If startIndex or length is less than zero, or startIndex + length is greater than the length of this instance.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`TextEncoder.Encode` documents `ArgumentException` for this condition: **The TryEncodeUnicodeScalar method failed. The encoder does not implement MaxOutputCharactersPerInputCharacter correctly**.

Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Encodings.Web.TextEncoder`.

```text
Operation   TextEncoder.Encode(value)
Arrange     The TryEncodeUnicodeScalar method failed. The encoder does not implement MaxOutputCharactersPerInputCharacter correctly.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`DateTime.IsLeapYear` documents `ArgumentOutOfRangeException` for this condition: **year is less than 1 or greater than 9999**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.DateTime`.

```text
Operation   DateTime.IsLeapYear(year)
Arrange     year is less than 1 or greater than 9999.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`XmlWriter.WriteQualifiedName` documents `ArgumentException` for this condition: **localName is either null or String.Empty. localName is not a valid name**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Xml.XmlWriter`.

```text
Operation   XmlWriter.WriteQualifiedName(localName, ns)
Arrange     localName is either null or String.Empty. localName is not a valid name.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`Utf8JsonWriter.WriteBooleanValue` documents `InvalidOperationException` for this condition: **Validation is enabled, and the operation would result in writing invalid JSON**. Build two independent instances.

Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.Utf8JsonWriter`.

```text
Operation   Utf8JsonWriter.WriteBooleanValue(value)
Arrange     Validation is enabled, and the operation would result in writing invalid JSON.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonSerializer.SerializeToNode` documents `NotSupportedException` for this condition: **There is no compatible JsonConverter for TValue or its serializable members**. Repeat the call with the required capability available. Retrying on the original instance with the same capabilities cannot add support.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonSerializer`.

```text
Operation   JsonSerializer.SerializeToNode(value, jsonTypeInfo)
Arrange     There is no compatible JsonConverter for TValue or its serializable members.
Observe     NotSupportedException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`JsonSerializer.SerializeToElement` documents `InvalidOperationException` for this condition: **The GetTypeInfo method of the provided context returns null for the type to convert**.

Build two independent instances. Put only one into the state described above, then compare the same operation on both. Reusing the first instance could carry its state into the control.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Text.Json.JsonSerializer`.

```text
Operation   JsonSerializer.SerializeToElement(value, inputType, context)
Arrange     The GetTypeInfo method of the provided context returns null for the type to convert.
Observe     InvalidOperationException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`UmAlQuraCalendar.GetMonthsInYear` documents `ArgumentException` for this condition: **era is outside the range supported by this calendar**. Start with a known compatible set of arguments. Change only the relationship described above. An argument can be valid alone and still conflict with another parameter.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.UmAlQuraCalendar`.

```text
Operation   UmAlQuraCalendar.GetMonthsInYear(year, era)
Arrange     era is outside the range supported by this calendar.
Observe     ArgumentException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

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

`CharUnicodeInfo.GetUnicodeCategory` documents `ArgumentOutOfRangeException` for this condition: **index is outside the range of valid indexes in s**. Keep the other arguments fixed. Test a value just inside the documented range, then move one step beyond that same endpoint to isolate the limit.

**Real-world example** — turn a production report into a contract test. Use this test plan for the overload on `System.Globalization.CharUnicodeInfo`.

```text
Operation   CharUnicodeInfo.GetUnicodeCategory(s, index)
Arrange     index is outside the range of valid indexes in s.
Observe     ArgumentOutOfRangeException
```

**Assertion.** Put the call itself inside the assertion. For a task, await it there. For a deferred sequence, enumerate it there. Otherwise the test may finish before the failing code runs.

**Official documentation**

- [CharUnicodeInfo.GetUnicodeCategory overloads](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.charunicodeinfo.getunicodecategory)
- [Handling exceptions in .NET](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `CharUnicodeInfo, GetUnicodeCategory, ArgumentOutOfRangeException, .NET`

**Follow-ups:**

- How would you isolate this failure from other checks in CharUnicodeInfo.GetUnicodeCategory?
- Where would you handle ArgumentOutOfRangeException if this happened inside a worker?

## case-fault-dn-text-incident-01 --- A partner date swaps month and day

**question_id:** `case-fault-dn-text-incident-01`\
**topic_id:** `case-fault-dn-text`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A partner date swaps month and day. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
DateTime.Parse(raw)
```

**Answer**

**What happens.** `DateTime.Parse` uses the current culture. The partner sends `03/04/2026` meaning 3 April. On a server running `en-US` it is parsed as March 4, and on `en-GB` as 3 April. Behaviour changes with the server's locale, so the bug appears after a move to a container or cloud host with a different default culture. Dates over 12 such as `25/04` may throw instead.

**Fix.** Parse the agreed format exactly with the invariant culture: `DateTime.ParseExact(raw, "dd/MM/yyyy", CultureInfo.InvariantCulture)`, or `TryParseExact` when invalid input is expected. Use `DateOnly` for a date without time. Ask partners to send ISO 8601 (`yyyy-MM-dd`), which is unambiguous.

**Watch for.** Decide the time zone for date-times (`DateTimeOffset`, `DateTimeStyles.AssumeUniversal`). The regression test: set `CultureInfo.CurrentCulture` to `en-US` in the test and assert `03/04/2026` parses to 3 April, and that `13/13/2026` fails.

**Real-world example** — corrected fragment

```text
DateTime.ParseExact(raw,"dd/MM/yyyy",CultureInfo.InvariantCulture)
```

**Regression check** — Parse 03/04/2026 under US and UK cultures. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [DateTime.ParseExact](https://learn.microsoft.com/en-us/dotnet/api/system.datetime.parseexact)
- [Parse date and time strings](https://learn.microsoft.com/en-us/dotnet/standard/base-types/parsing-datetime)

**Keywords:** `Text, dates and structured data - failure analysis, scenario, swaps, month`

**Follow-ups:**

- What changes if the supplier sends a timestamp with an offset?
- What would a caller relying on the previous behavior need to change?
