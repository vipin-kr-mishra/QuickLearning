/* C# — Intermediate. 30 questions. See data/manifest.js for the authoring guide. */
QL.register({
  id: "csharp-intermediate",
  topic: "C#",
  level: "Intermediate",
  short: "C# Intermediate",
  accent: "violet",
  desc: "The next step after the basics: generics, delegates and events, async and threads, reflection, and the keywords that turn an OK answer into a confident one.",
  questions: [

    {
      id: "async-await-purpose",
      q: "What is the purpose of async and await keywords in C#?",
      tldr: "They let you wait for slow work without blocking the thread, while the code still reads top to bottom like normal code.",
      tags: ["async", "tasks"],
      seeAlso: ["csharp-basic/async-await", "csharp-intermediate/task-vs-thread"],
      a: [
        { p: "When the code reaches `await` and the work is not finished yet, the method **pauses** and the thread goes off to do other jobs. When the work finishes, the method **continues** from the same line." },
        { ul: [
          "**No new thread is created** for waiting. For web calls, files and database calls, the operating system does the waiting.",
          "In a **desktop app**, the screen does not freeze. On a **web server**, the same threads can handle more requests.",
          "Errors work normally: wrap the `await` in `try/catch`.",
          "Return `Task` or `Task<T>`. Use `async void` only for event handlers like button clicks."
        ] },
        { code: `public async Task<string> GetWeatherAsync(string city)
{
    using var client = new HttpClient();
    string json = await client.GetStringAsync("https://api.example.com/weather/" + city);
    return json;
}

// Two calls that do not depend on each other: start both, then wait for both
Task<string> delhi  = GetWeatherAsync("Delhi");
Task<string> mumbai = GetWeatherAsync("Mumbai");
string[] results = await Task.WhenAll(delhi, mumbai);   // faster than two awaits in a row`, lang: "csharp" },
        { note: "Two `await`s one after another run **one by one**. If the calls are independent, start them both and use `Task.WhenAll` to wait for them together.", kind: "tip" },
        { note: "💡 Say it like this: 'async/await lets me write non-blocking code that looks like normal code. At await the thread is released, and the method resumes when the work completes.'", kind: "tip" }
      ]
    },

    {
      id: "delegates-and-events",
      q: "Explain the concept of delegates and events in C#.",
      tldr: "A delegate is a variable that holds a method. An event is a delegate with a safety lock: outside code can only subscribe or unsubscribe, and only the owner class can fire it.",
      tags: ["delegates", "events"],
      flag: "doubt",
      seeAlso: ["csharp-intermediate/delegate-vs-event", "csharp-basic/delegate"],
      a: [
        { p: "Think of a **YouTube channel**. Viewers can subscribe and unsubscribe (`+=` and `-=`). Only the channel owner can upload a video, which notifies everyone (raising the event)." },
        { code: `public class Channel
{
    public event Action<string> VideoUploaded;    // the event

    public void Upload(string title)
    {
        Console.WriteLine("Uploading " + title);
        VideoUploaded?.Invoke(title);             // notify all subscribers
    }
}

var channel = new Channel();

channel.VideoUploaded += title => Console.WriteLine("Ann got: " + title);
channel.VideoUploaded += title => Console.WriteLine("Bob got: " + title);

channel.Upload("C# Tips");
// Uploading C# Tips
// Ann got: C# Tips
// Bob got: C# Tips`, lang: "csharp" },
        { ul: [
          "`?.Invoke` is used because the event is `null` when nobody has subscribed.",
          "In real projects the standard type is `EventHandler` / `EventHandler<T>`, with `(object sender, EventArgs e)` parameters.",
          "**Unsubscribe** (`-=`) when a listener is no longer needed. Otherwise the event keeps it alive in memory, a common memory leak."
        ] },
        { note: "💡 Say it like this: 'A delegate holds a reference to a method. An event wraps a delegate so outside code can only subscribe and unsubscribe, and only the owning class can raise it. It is the publisher-subscriber pattern.'", kind: "tip" }
      ]
    },

    {
      id: "task-vs-thread",
      q: "What is a Task in C#? How does it differ from Thread?",
      tldr: "A Thread is a real worker you create and manage yourself. A Task is a job you hand over; .NET runs it on a shared pool of workers and gives you the result, errors and cancellation for free.",
      tags: ["async", "threading"],
      seeAlso: ["csharp-intermediate/async-await-purpose"],
      a: [
        { p: "A **Thread** is like **hiring a new employee** for one job: expensive and slow to set up. A **Task** is like **giving the job to an existing team** (the thread pool): someone who is free picks it up." },
        { table: { head: ["", "`Thread`", "`Task`"], rows: [
          ["What it is", "A real operating-system thread", "A job, usually run on the thread pool"],
          ["Cost", "Expensive to create", "Cheap, threads are reused"],
          ["Return a result", "Not easily", "Yes, with `Task<T>`"],
          ["Works with `await`", "No", "Yes"],
          ["Cancel", "Hard", "Easy, with `CancellationToken`"]
        ] } },
        { code: `// Thread: old, low-level way
var thread = new Thread(() => Console.WriteLine("Running on a thread"));
thread.Start();
thread.Join();                         // wait for it

// Task: modern way, and it can return a result
Task<int> task = Task.Run(() => 10 + 20);
int result = await task;
Console.WriteLine(result);             // 30`, lang: "csharp" },
        { note: "Use `Task.Run` for **CPU-heavy** work like big calculations. For **I/O** like web or database calls, just `await` the async method; no extra thread is needed.", kind: "tip" },
        { note: "💡 Say it like this: 'A Thread is a low-level OS thread. A Task is a higher-level unit of work that usually runs on the thread pool, returns results, supports await and cancellation. I almost always use Task.'", kind: "tip" }
      ]
    },

    {
      id: "lock-and-monitor",
      q: "Describe the lock statement and Monitor class in C#.",
      tldr: "`lock` makes sure only one thread at a time can run a block of code. It is a short form of `Monitor.Enter` and `Monitor.Exit`.",
      tags: ["threading", "synchronisation"],
      a: [
        { p: "Think of a **single key for a bathroom**. Whoever has the key goes in. Everyone else waits until the key comes back. `lock` is that key." },
        { code: `public class BankAccount
{
    private readonly object _lock = new object();
    private decimal _balance = 100;

    public void Withdraw(decimal amount)
    {
        lock (_lock)                      // only one thread at a time
        {
            if (_balance >= amount)
                _balance -= amount;
        }
    }
}`, lang: "csharp" },
        { p: "Without the lock, two threads could both see a balance of 100, both withdraw 80, and the account goes negative." },
        { code: `// What lock does behind the scenes
Monitor.Enter(_lock);
try
{
    // your code
}
finally
{
    Monitor.Exit(_lock);    // always released, even on an error
}`, lang: "csharp" },
        { ul: [
          "Always lock on a **private object**, never on `this` or a string.",
          "Keep the code inside the lock short.",
          "`Monitor` can do more, like `TryEnter` with a timeout.",
          "You cannot use `await` inside a `lock`. For async code, use `SemaphoreSlim`."
        ] },
        { note: "💡 Say it like this: 'lock allows only one thread at a time into a block. It compiles to Monitor.Enter and Monitor.Exit in a try/finally. I always lock on a private readonly object.'", kind: "tip" }
      ]
    },

    {
      id: "extension-methods",
      q: "What are extension methods in C# and how are they used?",
      tldr: "Extension methods are static methods with `this` on the first parameter. They let you add methods to a type you cannot change and call them like normal methods.",
      tags: ["functional", "linq"],
      seeAlso: ["csharp-basic/extension-methods"],
      a: [
        { ul: [
          "Three rules: a **static class**, a **static method**, and **`this`** before the first parameter.",
          "The original type is not changed. The compiler just turns your call into a normal static method call.",
          "You need a `using` for the namespace, or the method does not show up.",
          "If the type already has a method with the same name, the type's own method wins.",
          "LINQ is built this way: `Where`, `Select` and friends are extension methods on `IEnumerable<T>`."
        ] },
        { code: `public static class DateExtensions
{
    public static bool IsWeekend(this DateTime date)
    {
        return date.DayOfWeek == DayOfWeek.Saturday
            || date.DayOfWeek == DayOfWeek.Sunday;
    }
}

DateTime today = new DateTime(2026, 12, 5);   // a Saturday
Console.WriteLine(today.IsWeekend());          // True

// Behind the scenes the compiler calls:
// DateExtensions.IsWeekend(today)`, lang: "csharp" },
        { note: "💡 Say it like this: 'Extension methods let me add methods to existing types without inheritance or changing their code. They are static methods with this on the first parameter, and LINQ is built on them.'", kind: "tip" }
      ]
    },

    {
      id: "using-idisposable",
      q: "Explain the use of using statement and IDisposable interface in C#.",
      tldr: "IDisposable gives a class a Dispose() method that releases things like files and connections. `using` makes sure Dispose() is always called, even if an error happens.",
      tags: ["resources", "idisposable"],
      seeAlso: ["csharp-basic/using-statement"],
      a: [
        { p: "The garbage collector frees **memory**, but it does not close **files, database connections or network sockets**. `Dispose()` is where you close those, right away, instead of \"sometime later\"." },
        { code: `public class LogWriter : IDisposable
{
    private readonly StreamWriter _writer = new StreamWriter("app.log");

    public void Write(string message) => _writer.WriteLine(message);

    public void Dispose()
    {
        _writer.Dispose();                    // close the file
        Console.WriteLine("Log file closed");
    }
}

using (var log = new LogWriter())
{
    log.Write("App started");
}   // Dispose() is called here automatically
// Output: Log file closed`, lang: "csharp" },
        { ul: [
          "`using` is turned into a `try/finally` that calls `Dispose()` in the `finally`.",
          "`Dispose()` should be safe to call twice.",
          "If your class holds an `IDisposable` field, your class should be `IDisposable` too.",
          "For async cleanup, use `IAsyncDisposable` with `await using`."
        ] },
        { note: "💡 Say it like this: 'IDisposable is for releasing unmanaged resources like files and connections on time. The using statement guarantees Dispose() is called, even if an exception happens.'", kind: "tip" }
      ]
    },

    {
      id: "delegate-vs-event",
      q: "What is a delegate in C#? How is it different from an event?",
      tldr: "A delegate is a type that holds methods. An event is a delegate with restrictions: outside code can only add or remove handlers, not fire it or wipe it.",
      tags: ["delegates", "events"],
      flag: "doubt",
      seeAlso: ["csharp-intermediate/delegates-and-events"],
      a: [
        { p: "It is like a **public field vs a property**. A public delegate field is wide open. An event is the protected version." },
        { table: { head: ["From outside the class", "Public delegate", "`event`"], rows: [
          ["Subscribe `+=`", "Yes", "Yes"],
          ["Unsubscribe `-=`", "Yes", "Yes"],
          ["Replace all with `=`", "**Yes (dangerous)**", "No"],
          ["Fire it", "**Yes, anyone can**", "No, only the owner class"]
        ] } },
        { code: `public class Alarm
{
    public Action OnRingDelegate;          // plain delegate
    public event Action OnRingEvent;       // event
}

var alarm = new Alarm();

alarm.OnRingDelegate += () => Console.WriteLine("Ring");
alarm.OnRingDelegate();           // allowed: an outsider can fire it
alarm.OnRingDelegate = null;      // allowed: wipes out everyone's handlers!

// alarm.OnRingEvent = null;      // compile error
// alarm.OnRingEvent();           // compile error
alarm.OnRingEvent += () => Console.WriteLine("Wake up!");   // only this is allowed`, lang: "csharp" },
        { note: "💡 Say it like this: 'A delegate is a type that points to methods. An event is a member that wraps a delegate, so outside code can only use += and -=, and only the owner can raise it.'", kind: "tip" }
      ]
    },

    {
      id: "generics",
      q: "What are Generics in C#? Explain with an example.",
      tldr: "Generics let you write a class or method once with a placeholder type `T`, and then use it with any type, while staying type-safe.",
      tags: ["generics"],
      a: [
        { p: "Think of a **box with a label**: `Box<Apple>`, `Box<Book>`. The box works the same way, but once labelled, you cannot put the wrong thing inside." },
        { ul: [
          "**Reuse**: one class works for many types.",
          "**Type safety**: a `List<int>` cannot hold a `string`.",
          "**Speed**: no casting and no boxing of value types.",
          "**Constraints** (`where T : ...`) limit which types are allowed."
        ] },
        { code: `public class Box<T>
{
    private T _item;
    public void Put(T item) => _item = item;
    public T Take() => _item;
}

var numberBox = new Box<int>();
numberBox.Put(42);
int n = numberBox.Take();          // no cast needed

var textBox = new Box<string>();
textBox.Put("hello");
// textBox.Put(5);                 // compile error: wrong type

// Generic method
static void Swap<T>(ref T a, ref T b)
{
    T temp = a;
    a = b;
    b = temp;
}`, lang: "csharp" },
        { table: { head: ["Constraint", "Means"], rows: [
          ["`where T : class`", "T must be a reference type"],
          ["`where T : struct`", "T must be a value type"],
          ["`where T : new()`", "T must have an empty constructor"],
          ["`where T : Animal`", "T must be Animal or a child of it"],
          ["`where T : IComparable<T>`", "T must implement that interface"]
        ] } },
        { note: "💡 Say it like this: 'Generics let me write type-safe, reusable code with a type parameter T. I get compile-time checking and no boxing, like List<T> and Dictionary<K,V>.'", kind: "tip" }
      ]
    },

    {
      id: "covariance-contravariance",
      q: "Explain covariance and contravariance in C# with examples.",
      tldr: "Covariance (`out`) lets you use a list of Dogs where a list of Animals is expected, when you only read from it. Contravariance (`in`) is the opposite: something that handles any Animal can be used where a Dog handler is needed.",
      tags: ["generics", "variance"],
      flag: "doubt",
      a: [
        { p: "Simple rule: ask **\"does T only come OUT, or only go IN?\"**" },
        { p: "**Covariance (`out`).** A basket of mangoes only *gives* you mangoes, and every mango is a fruit. So it is safe to treat it as a basket of fruits, if you only take things **out**:" },
        { code: `IEnumerable<string> names = new List<string> { "Ann", "Bob" };
IEnumerable<object> things = names;      // OK: IEnumerable<out T> only gives items out

// List<object> list = new List<string>();   // error!
// If this were allowed, you could do list.Add(123) and put a number in a string list.`, lang: "csharp" },
        { p: "**Contravariance (`in`).** A printer that can print *any* object can surely print a string. So it is safe to use it where a string printer is needed, because T only goes **in**:" },
        { code: `Action<object> printAnything = x => Console.WriteLine(x);
Action<string> printText = printAnything;   // OK: Action<in T> only takes items in

printText("hello");                         // hello`, lang: "csharp" },
        { table: { head: ["", "Keyword", "Direction", "Example"], rows: [
          ["Covariance", "`out`", "Child to parent", "`IEnumerable<string>` used as `IEnumerable<object>`"],
          ["Contravariance", "`in`", "Parent to child", "`Action<object>` used as `Action<string>`"],
          ["Invariance", "none", "No conversion", "`List<T>`"]
        ] } },
        { note: "Memory trick: **out = output = covariance**, **in = input = contravariance**. It only works on interfaces and delegates, not on classes like `List<T>`.", kind: "tip" },
        { note: "💡 Say it like this: 'Covariance, marked out, lets me use a more specific type where T is only returned, like IEnumerable<string> as IEnumerable<object>. Contravariance, marked in, lets me use a more general type where T is only taken in, like Action<object> as Action<string>.'", kind: "tip" }
      ]
    },

    {
      id: "linq-in-csharp",
      q: "What is LINQ in C#? Provide an example.",
      tldr: "LINQ (Language Integrated Query) lets you filter, group and sort data with C# code, and the same style works for lists, databases and XML.",
      tags: ["linq"],
      seeAlso: ["linq/what-is-linq", "linq/query-vs-method-syntax"],
      a: [
        { ul: [
          "Works on lists in memory and on databases (through Entity Framework, where it becomes SQL).",
          "**Deferred execution**: writing the query does not run it. It runs when you loop over it or call `ToList()`.",
          "Two styles: **method syntax** and **query syntax**. Same result."
        ] },
        { code: `var students = new List<Student>
{
    new Student { Name = "Ann",  Class = "A", Marks = 90 },
    new Student { Name = "Bob",  Class = "B", Marks = 65 },
    new Student { Name = "Cid",  Class = "A", Marks = 75 },
    new Student { Name = "Dev",  Class = "B", Marks = 85 }
};

// Students who passed with 70+, best first
var toppers = students
    .Where(s => s.Marks >= 70)
    .OrderByDescending(s => s.Marks)
    .Select(s => s.Name)
    .ToList();
// Ann, Dev, Cid

// Average marks per class
var averages = students
    .GroupBy(s => s.Class)
    .Select(g => new { Class = g.Key, Avg = g.Average(s => s.Marks) });
// A: 82.5, B: 75`, lang: "csharp" },
        { note: "💡 Say it like this: 'LINQ gives me one consistent, type-safe way to query collections and databases with methods like Where, Select, GroupBy and OrderBy. Queries are deferred until I enumerate them.'", kind: "tip" }
      ]
    },

    {
      id: "anonymous-methods",
      q: "What are anonymous methods in C#? Provide an example.",
      tldr: "An anonymous method is a method with no name, written inline with the `delegate` keyword. It is the older form of a lambda; today we write lambdas instead.",
      tags: ["delegates", "functional"],
      a: [
        { code: `// Anonymous method (C# 2, old style)
Func<int, int> double1 = delegate (int x) { return x * 2; };

// Lambda (modern style, same thing)
Func<int, int> double2 = x => x * 2;

Console.WriteLine(double1(5));   // 10
Console.WriteLine(double2(5));   // 10`, lang: "csharp" },
        { ul: [
          "Both have no name and can use variables from outside.",
          "Lambdas are shorter and easier to read.",
          "You will still see the `delegate` style in older code, so it is good to recognise it."
        ] },
        { note: "💡 Say it like this: 'An anonymous method is an inline, unnamed method written with the delegate keyword. Lambdas replaced them because they are shorter and more powerful.'", kind: "tip" }
      ]
    },

    {
      id: "yield-keyword",
      q: "What is the yield keyword in C#? Provide an example.",
      tldr: "`yield return` gives back items one at a time, only when they are asked for. The method pauses after each item and continues from the same place next time.",
      tags: ["iterators", "lazy"],
      a: [
        { p: "A **normal method** is like a truck that delivers the whole order at once. A **yield method** is like a vending machine: you get one item each time you press the button." },
        { ul: [
          "`yield return` gives one item and pauses.",
          "`yield break` stops early.",
          "The full list is never built, so it uses very little memory.",
          "Nothing runs until someone loops over the result."
        ] },
        { code: `static IEnumerable<int> EvenNumbers(int max)
{
    for (int i = 0; i <= max; i += 2)
    {
        Console.WriteLine("Making " + i);
        yield return i;                   // give one, then pause
    }
}

foreach (int n in EvenNumbers(4))
    Console.WriteLine("Got " + n);

// Making 0
// Got 0
// Making 2
// Got 2
// Making 4
// Got 4`, lang: "csharp" },
        { p: "Notice how \"Making\" and \"Got\" take turns. Each item is created only when the loop asks for it." },
        { note: "💡 Say it like this: 'yield return builds an iterator that produces items lazily, one at a time, keeping its state between calls. It saves memory for large or endless sequences.'", kind: "tip" }
      ]
    },

    {
      id: "nullable-types",
      q: "Explain the concept of a Nullable type in C#.",
      tldr: "`int?` lets a value type like int also hold `null`, meaning \"no value\".",
      tags: ["null-safety"],
      a: [
        { p: "Example: a form field **Age** that the user left empty. With a plain `int` you would have to store `0`, but 0 is a real age. `int?` lets you store \"not given\"." },
        { ul: [
          "`int?` is short for `Nullable<int>`.",
          "`HasValue` tells you if there is a value. `Value` gets it (and throws if there is none).",
          "Use `??` or `GetValueOrDefault()` to read it safely."
        ] },
        { code: `int? age = null;

Console.WriteLine(age.HasValue);           // False
Console.WriteLine(age ?? 18);              // 18  (default when null)

age = 25;
if (age.HasValue)
    Console.WriteLine(age.Value);          // 25

int? a = 5, b = null;
int? sum = a + b;                          // null: if one side is null, the result is null`, lang: "csharp" },
        { note: "Do not confuse this with `string?` (nullable reference types, C# 8). That only adds compiler warnings to help you avoid null bugs.", kind: "warn" },
        { note: "💡 Say it like this: 'A nullable value type, like int?, can hold a normal value or null. I check HasValue or use ?? to give a default. It is useful for optional values and database columns.'", kind: "tip" }
      ]
    },

    {
      id: "partial-keyword",
      q: "What is the purpose of the partial keyword in C#?",
      tldr: "`partial` lets you split one class across several files. The compiler joins them into one class.",
      tags: ["organisation", "codegen"],
      a: [
        { ul: [
          "Main use: keep **code generated by a tool** in one file and **your own code** in another, so the tool can regenerate its file without deleting your work.",
          "Examples: WinForms designer files, Entity Framework models.",
          "Every part must use the `partial` keyword and be in the same project and namespace."
        ] },
        { code: `// File: Customer.Generated.cs  (made by a tool)
public partial class Customer
{
    public int Id { get; set; }
    public string Name { get; set; }
}

// File: Customer.cs  (your code)
public partial class Customer
{
    public string Greeting() => "Hello " + Name;
}

// Used as one class
var c = new Customer { Name = "Ann" };
Console.WriteLine(c.Greeting());   // Hello Ann`, lang: "csharp" },
        { note: "💡 Say it like this: 'partial lets one class be split across files and merged at compile time. It is mainly used to keep generated code separate from hand-written code.'", kind: "tip" }
      ]
    },

    {
      id: "default-keyword",
      q: "Explain the use of the default keyword in C#.",
      tldr: "`default` gives the \"empty\" value of a type: 0 for numbers, false for bool, null for classes. It is most useful in generic code.",
      tags: ["generics", "fundamentals"],
      a: [
        { ul: [
          "`default(int)` is `0`, `default(bool)` is `false`, `default(string)` is `null`.",
          "In a generic method you do not know what `T` is, so you cannot write `0` or `null`. `default` works for any `T`.",
          "It is also used as the `default:` case in a `switch` statement."
        ] },
        { code: `int    a = default;     // 0
bool   b = default;     // false
string s = default;     // null

static T FirstOrEmpty<T>(List<T> items)
{
    if (items.Count == 0)
        return default;     // 0 for int, null for string, and so on
    return items[0];
}

FirstOrEmpty(new List<int>());      // 0
FirstOrEmpty(new List<string>());   // null`, lang: "csharp" },
        { note: "💡 Say it like this: 'default returns the default value of a type: zero, false or null. It is especially useful in generic code, where I do not know the actual type.'", kind: "tip" }
      ]
    },

    {
      id: "tuples",
      q: "What are tuples in C#? Provide an example.",
      tldr: "A tuple is a quick way to group a few values together without creating a class. It is often used to return more than one value from a method.",
      tags: ["types"],
      a: [
        { ul: [
          "Write it with brackets: `(int, string)`.",
          "You can **name** each item: `(int Age, string Name)`.",
          "You can **unpack** a tuple into separate variables in one line.",
          "Use the modern `(a, b)` style. The old `Tuple<T1, T2>` class with `Item1`, `Item2` is harder to read."
        ] },
        { code: `static (int Min, int Max) FindMinMax(int[] numbers)
{
    return (numbers.Min(), numbers.Max());
}

var result = FindMinMax(new[] { 4, 9, 1, 7 });
Console.WriteLine(result.Min);    // 1
Console.WriteLine(result.Max);    // 9

var (low, high) = FindMinMax(new[] { 4, 9, 1, 7 });   // unpack
Console.WriteLine(low + " to " + high);                // 1 to 9

int x = 1, y = 2;
(x, y) = (y, x);                  // swap: x = 2, y = 1`, lang: "csharp" },
        { note: "💡 Say it like this: 'Tuples group a few values without a new class. I mostly use named value tuples to return multiple values from a method, and deconstruct them on the other side.'", kind: "tip" }
      ]
    },

    {
      id: "reflection",
      q: "Explain the concept of reflection in C#.",
      tldr: "Reflection lets your code look at itself while running: find out what properties and methods a class has, and use them by name.",
      tags: ["reflection", "metadata"],
      a: [
        { p: "Think of it as your code **looking in a mirror**. At runtime it can ask, \"What properties does this object have? What are their values?\"" },
        { ul: [
          "It lives in the `System.Reflection` namespace and starts with `typeof(...)` or `obj.GetType()`.",
          "Used by tools that must work with classes they have never seen: **JSON serializers, Entity Framework, test frameworks, dependency injection**.",
          "It is **slower** than normal code, so do not use it in places that run millions of times."
        ] },
        { code: `public class Product
{
    public string Name { get; set; } = "Pen";
    public decimal Price { get; set; } = 10;
}

var product = new Product();
Type type = product.GetType();

foreach (var prop in type.GetProperties())
    Console.WriteLine(prop.Name + " = " + prop.GetValue(product));
// Name = Pen
// Price = 10

// Set a property by its name (as a string)
type.GetProperty("Price").SetValue(product, 25m);
Console.WriteLine(product.Price);   // 25`, lang: "csharp" },
        { note: "💡 Say it like this: 'Reflection lets me inspect types at runtime, read properties and attributes, and call methods by name. Frameworks like serializers and EF rely on it, but it is slower, so I avoid it in hot code.'", kind: "tip" }
      ]
    },

    {
      id: "attributes",
      q: "What are attributes in C#? Provide an example.",
      tldr: "Attributes are labels in square brackets, like `[Required]`, that add extra information to your code. Frameworks read these labels and act on them.",
      tags: ["metadata", "reflection"],
      seeAlso: ["csharp-advanced/custom-attribute"],
      a: [
        { ul: [
          "Written in `[ ]` above a class, method or property.",
          "They do **nothing on their own**. Something (the compiler or a framework) has to read them.",
          "Common ones: `[Obsolete]` (warn when used), `[Required]` (validation), `[HttpGet]` (web API), `[Serializable]`."
        ] },
        { code: `public class User
{
    [Required]                       // validation: must have a value
    [StringLength(50)]               // validation: max 50 characters
    public string Name { get; set; }

    [Obsolete("Use Email instead")]  // compiler shows a warning if used
    public string Mail { get; set; }
}

var user = new User();
user.Mail = "a@b.com";   // warning: 'Mail' is obsolete: 'Use Email instead'`, lang: "csharp" },
        { note: "💡 Say it like this: 'Attributes are declarative tags that add metadata to code. The compiler or frameworks read them, usually through reflection, for things like validation, routing and serialization.'", kind: "tip" }
      ]
    },

    {
      id: "nameof-operator",
      q: "What is the purpose of the nameof operator in C#?",
      tldr: "`nameof(x)` gives you the name of a variable, property or method as a string. If you rename it, the string updates too.",
      tags: ["fundamentals"],
      a: [
        { ul: [
          "Safe when renaming: rename the property and `nameof` updates. A hard-coded `\"Name\"` would silently be wrong.",
          "It is turned into a plain string when you build, so it costs nothing at runtime.",
          "Common uses: error messages, logging, and property-changed notifications."
        ] },
        { code: `public void Register(string email)
{
    if (string.IsNullOrEmpty(email))
        throw new ArgumentException("Email is required", nameof(email));
}

Console.WriteLine(nameof(Register));       // Register
Console.WriteLine(nameof(Console.Title));  // Title`, lang: "csharp" },
        { note: "💡 Say it like this: 'nameof returns the name of a symbol as a string at compile time. It keeps strings in sync when I rename things, so it is great for exceptions and logging.'", kind: "tip" }
      ]
    },

    {
      id: "func-and-action",
      q: "Explain the use of Func and Action delegates in C#.",
      tldr: "They are ready-made delegates. `Action` runs code and returns nothing. `Func` returns a value, and its last type is the return type.",
      tags: ["delegates", "functional"],
      seeAlso: ["csharp-basic/delegate"],
      a: [
        { table: { head: ["Delegate", "Returns", "Example"], rows: [
          ["`Action`", "Nothing", "`Action sayHi = () => Console.WriteLine(\"Hi\");`"],
          ["`Action<T>`", "Nothing", "`Action<string> print = s => Console.WriteLine(s);`"],
          ["`Func<TResult>`", "A value", "`Func<int> getAge = () => 30;`"],
          ["`Func<T, TResult>`", "A value (last type)", "`Func<int, int> square = x => x * x;`"],
          ["`Predicate<T>`", "`bool`", "`Predicate<int> isEven = x => x % 2 == 0;`"]
        ] } },
        { code: `Func<int, int, int> add = (a, b) => a + b;    // two ints in, int out
Action<string> log = msg => Console.WriteLine("[LOG] " + msg);

log("Sum is " + add(2, 3));     // [LOG] Sum is 5

// Passing logic into a method
static void Repeat(int times, Action action)
{
    for (int i = 0; i < times; i++)
        action();
}

Repeat(3, () => Console.WriteLine("Hello"));   // prints Hello 3 times`, lang: "csharp" },
        { note: "💡 Say it like this: 'Func and Action are built-in generic delegates. Action returns void, Func returns a value as its last type parameter, so I rarely need to declare my own delegate types.'", kind: "tip" }
      ]
    },

    {
      id: "gc-collect",
      q: "What is the purpose of GC.Collect method in C#?",
      tldr: "It forces the garbage collector to run right now. In normal code you should not call it; the GC already knows the best time to run.",
      tags: ["memory", "gc"],
      seeAlso: ["csharp-advanced/gc-collect-advanced", "csharp-basic/garbage-collection"],
      a: [
        { ul: [
          "`GC.Collect()` cleans up unused memory immediately.",
          "It usually **makes the app slower**: it pauses your threads and runs at a bad time.",
          "It does **not** close files or connections. That is `Dispose()`'s job.",
          "Fair uses: performance tests and memory measurements that need a clean start."
        ] },
        { code: `long before = GC.GetTotalMemory(false);

var data = new byte[10_000_000];   // 10 MB
data = null;                       // nothing uses it now

GC.Collect();                      // force a cleanup (for a test only)
long after = GC.GetTotalMemory(false);
Console.WriteLine(before + " -> " + after);`, lang: "csharp" },
        { note: "💡 Say it like this: 'GC.Collect forces a garbage collection. I would not call it in production code; if memory is a problem I fix the code that holds or creates too many objects.'", kind: "tip" }
      ]
    },

    {
      id: "readonly-keyword",
      q: "Explain the readonly keyword in C#.",
      tldr: "A readonly field can only be set when declared or in the constructor. After that, it cannot be pointed at something else.",
      tags: ["immutability"],
      seeAlso: ["csharp-intermediate/const-vs-readonly"],
      a: [
        { ul: [
          "Set it at the declaration or in a constructor, then it is locked.",
          "It locks the **variable**, not the **object inside it**. You can still add items to a `readonly List`, you just cannot replace the list.",
          "Very common for services passed into a constructor."
        ] },
        { code: `public class ShoppingCart
{
    private readonly List<string> _items = new List<string>();
    private readonly string _owner;

    public ShoppingCart(string owner)
    {
        _owner = owner;                     // allowed in the constructor
    }

    public void Add(string item)
    {
        _items.Add(item);                   // allowed: changing what is inside
        // _items = new List<string>();     // error: cannot replace the list
        // _owner = "someone else";         // error: cannot change after constructor
    }
}`, lang: "csharp" },
        { note: "💡 Say it like this: 'A readonly field can be assigned only at declaration or in the constructor. It protects the reference, not the contents of the object it points to.'", kind: "tip" }
      ]
    },

    {
      id: "volatile-keyword",
      q: "What is volatile keyword in C#?",
      tldr: "`volatile` makes every thread read the latest value of a field instead of an old cached copy. It does not make operations like `++` thread-safe.",
      tags: ["threading", "memory-model"],
      a: [
        { p: "For speed, the CPU may keep a copy of a variable close by. Then one thread may keep reading its old copy and never notice that another thread changed it. `volatile` says \"always read the real, latest value\"." },
        { code: `public class Worker
{
    private volatile bool _stop;          // always read fresh

    public void Run()
    {
        while (!_stop)                    // sees the change made by another thread
        {
            DoWork();
        }
    }

    public void Stop() => _stop = true;   // called from another thread
}`, lang: "csharp" },
        { ul: [
          "Good for a simple **flag** like \"stop now\".",
          "**Not enough for counters**: `count++` is read, add, write, and two threads can still clash. Use `Interlocked.Increment(ref count)` or `lock`.",
          "In modern code, a `CancellationToken` is the usual way to stop work."
        ] },
        { note: "💡 Say it like this: 'volatile ensures reads and writes of a field always see the latest value across threads. It does not make compound operations atomic, so for counters I use Interlocked or lock.'", kind: "tip" }
      ]
    },

    {
      id: "in-keyword",
      q: "Explain the purpose of the in keyword in C#.",
      tldr: "`in` has three uses: a read-only parameter passed without copying, the `in` of a `foreach` loop, and marking a generic type as contravariant.",
      tags: ["parameters", "generics"],
      a: [
        { p: "**1. Read-only parameter.** The value is passed by reference (no copy), but the method cannot change it. Useful for large structs:" },
        { code: `static void Print(in Point p)
{
    Console.WriteLine(p.X);
    // p.X = 10;     // error: in parameters are read-only
}`, lang: "csharp" },
        { p: "**2. In a loop**, it means \"for each item in this collection\":" },
        { code: `foreach (var name in names)
    Console.WriteLine(name);`, lang: "csharp" },
        { p: "**3. Generic contravariance**: `T` is only used as input." },
        { code: `public interface IPrinter<in T>
{
    void Print(T item);
}`, lang: "csharp" },
        { table: { head: ["", "`in`", "`ref`", "`out`"], rows: [
          ["Method can change it", "No", "Yes", "Must set it"],
          ["Caller must set it first", "Yes", "Yes", "No"]
        ] } },
        { note: "💡 Say it like this: 'As a parameter modifier, in passes by reference but read-only, mainly to avoid copying large structs. It is also used in foreach and to mark contravariant generic types.'", kind: "tip" }
      ]
    },

    {
      id: "const-vs-readonly",
      q: "What is the difference between const and readonly in C#?",
      tldr: "`const` is fixed when you build the code. `readonly` is set once when the app runs, at declaration or in the constructor.",
      tags: ["immutability"],
      seeAlso: ["csharp-basic/readonly-vs-const", "csharp-intermediate/readonly-keyword"],
      a: [
        { table: { head: ["", "`const`", "`readonly`"], rows: [
          ["Value decided", "At build time", "At runtime"],
          ["Where you set it", "Only at the declaration", "Declaration or constructor"],
          ["Static?", "Always", "Only if you write `static readonly`"],
          ["Allowed types", "Numbers, `string`, `bool`, `enum`", "Any type"],
          ["Different value per object?", "No", "Yes"]
        ] } },
        { code: `public class AppSettings
{
    public const int MaxUsers = 100;                              // fixed in code
    public static readonly DateTime StartTime = DateTime.Now;     // known only at runtime
    public readonly string Region;                                // per object

    public AppSettings(string region) => Region = region;
}`, lang: "csharp" },
        { p: "A hidden catch: a `const` value is **copied into** every project that uses it. If another project uses `MaxUsers` and you change it to 200, that project still sees 100 until it is rebuilt. `static readonly` does not have this problem." },
        { note: "💡 Say it like this: 'const is a compile-time constant and is implicitly static. readonly is assigned at runtime, once, at declaration or in the constructor. For values that might change between versions, I prefer static readonly.'", kind: "tip" }
      ]
    },

    {
      id: "dynamic-type",
      q: "What is the dynamic type in C#?",
      tldr: "`dynamic` turns off type checking when you build. The compiler trusts you, and everything is checked only when the code runs.",
      tags: ["types", "dlr"],
      a: [
        { ul: [
          "A spelling mistake on a `dynamic` value compiles fine but crashes when the app runs.",
          "You lose IntelliSense, and it is slower.",
          "Real uses: talking to COM / Office, working with loosely shaped JSON, or other dynamic languages."
        ] },
        { code: `dynamic d = "hello";
Console.WriteLine(d.Length);     // 5   (checked at runtime)
// d.Foo();                      // compiles, but crashes at runtime

var v = "hello";                 // v is a string, checked when you build
// v.Foo();                      // compile error, caught early

object o = "hello";
// o.Length;                     // compile error, need a cast first
Console.WriteLine(((string)o).Length);   // 5`, lang: "csharp" },
        { table: { head: ["", "Type known", "Checked"], rows: [
          ["`var`", "Yes, the compiler works it out", "When you build"],
          ["`object`", "Base type, needs a cast", "When you build"],
          ["`dynamic`", "Not until runtime", "When the app runs"]
        ] } },
        { note: "💡 Say it like this: 'dynamic skips compile-time type checking and resolves members at runtime. It is useful for COM or dynamic data, but I lose safety and IntelliSense, so I use it rarely.'", kind: "tip" }
      ]
    },

    {
      id: "params-keyword",
      q: "Explain the params keyword in C#.",
      tldr: "`params` lets a method accept any number of arguments, separated by commas.",
      tags: ["parameters"],
      a: [
        { ul: [
          "It must be the **last** parameter, and you can only have one.",
          "The caller can pass zero, one or many values, or an array."
        ] },
        { code: `static int Sum(params int[] numbers)
{
    int total = 0;
    foreach (int n in numbers)
        total += n;
    return total;
}

Sum();                   // 0
Sum(5);                  // 5
Sum(1, 2, 3, 4);         // 10
Sum(new[] { 1, 2 });     // 3  (an array also works)

// Console.WriteLine also uses params
Console.WriteLine("{0} + {1} = {2}", 1, 2, 3);`, lang: "csharp" },
        { note: "💡 Say it like this: 'params lets a method take a variable number of arguments as an array. It must be the last parameter, like in Console.WriteLine or string.Format.'", kind: "tip" }
      ]
    },

    {
      id: "arraylist-vs-list",
      q: "What is the difference between ArrayList and List<T> in C#?",
      tldr: "ArrayList is the old list that stores everything as `object`, so it is not type-safe. List<T> is the generic, type-safe and faster version. Always use List<T>.",
      tags: ["collections", "generics"],
      a: [
        { table: { head: ["", "`ArrayList`", "`List<T>`"], rows: [
          ["Type safety", "No, accepts anything", "Yes, only type T"],
          ["Needs a cast when reading", "Yes", "No"],
          ["Speed", "Slower (boxing for numbers)", "Faster"],
          ["Use it", "Only in old code", "Always"]
        ] } },
        { code: `var old = new ArrayList();
old.Add(1);
old.Add("two");                 // allowed: no type check
int a = (int)old[0];            // cast needed
// int b = (int)old[1];         // crashes at runtime: "two" is not an int

var list = new List<int>();
list.Add(1);
// list.Add("two");             // compile error: caught early
int c = list[0];                // no cast needed`, lang: "csharp" },
        { note: "💡 Say it like this: 'ArrayList stores objects, so it needs casts and boxes value types. List<T> is generic, type-safe and faster, so I always use List<T>.'", kind: "tip" }
      ]
    },

    {
      id: "sealed-keyword",
      q: "What is the sealed keyword in C#?",
      tldr: "`sealed` on a class means no one can inherit from it. On an overridden method, it means child classes cannot override it again.",
      tags: ["oop"],
      seeAlso: ["csharp-basic/sealed-basic"],
      a: [
        { ul: [
          "`sealed class`: cannot be a parent class. `string` is sealed.",
          "`sealed override`: stops further overriding of that method.",
          "Why: the class was not designed to be extended, or a child class could break its rules.",
          "Small bonus: calls to sealed classes can be slightly faster."
        ] },
        { code: `public class Animal
{
    public virtual void Speak() => Console.WriteLine("...");
}

public class Dog : Animal
{
    public sealed override void Speak() => Console.WriteLine("Woof");
}

public class Puppy : Dog
{
    // public override void Speak() { }   // error: Speak is sealed in Dog
}

public sealed class Logger { }
// public class MyLogger : Logger { }     // error: Logger is sealed`, lang: "csharp" },
        { note: "💡 Say it like this: 'A sealed class cannot be inherited, and a sealed override cannot be overridden further. I seal classes that are not designed for extension.'", kind: "tip" }
      ]
    },

    {
      id: "obj-vs-bin",
      q: "What is the difference between obj and bin folder?",
      tldr: "`obj` holds temporary files used while building. `bin` holds the final output you run or deploy.",
      tags: ["tooling", "build"],
      a: [
        { p: "Think of a kitchen: `obj` is the **kitchen counter** with half-prepared ingredients. `bin` is the **plate served to the table**." },
        { table: { head: ["", "`obj/`", "`bin/`"], rows: [
          ["Contains", "Temporary build files", "Final DLL/EXE plus the DLLs it needs"],
          ["Used for", "Making the next build faster", "Running, debugging, deploying"],
          ["Safe to delete?", "Yes, rebuilt next time", "Yes, rebuilt next time"],
          ["In Git?", "No", "No"]
        ] } },
        { note: "Build acting strange even after you fixed the code? Delete both `bin` and `obj`, then rebuild. This fixes many odd build problems.", kind: "tip" },
        { note: "💡 Say it like this: 'obj is the intermediate folder the compiler works in; bin is the final output I run or deploy. Both are generated, so they are safe to delete and are not committed to Git.'", kind: "tip" }
      ]
    }

  ]
});
