/* C# — Advanced. 30 questions. See data/manifest.js for the authoring guide. */
QL.register({
  id: "csharp-advanced",
  topic: "C#",
  level: "Advanced",
  short: "C# Advanced",
  accent: "violet",
  desc: "How .NET works under the hood: memory and performance, threads and async internals, generating code at runtime, and the low-level tools you use when the profiler tells you to.",
  questions: [

    {
      id: "custom-attribute",
      q: "How do you implement a custom attribute in C#?",
      tldr: "Create a class that inherits from `Attribute`, end its name with \"Attribute\", then read it at runtime with reflection.",
      tags: ["metadata", "reflection"],
      seeAlso: ["csharp-intermediate/attributes"],
      a: [
        { ol: [
          "Create a class that inherits from `System.Attribute`. Name it `SomethingAttribute`.",
          "Optionally add `[AttributeUsage]` to say where it can be used (class, property, method...).",
          "Put it on your code: `[Something]` (you can skip the word \"Attribute\").",
          "Read it at runtime with `GetCustomAttribute<T>()`."
        ] },
        { code: `[AttributeUsage(AttributeTargets.Property)]
public class LabelAttribute : Attribute
{
    public string Text { get; }
    public LabelAttribute(string text) => Text = text;
}

public class Employee
{
    [Label("Full Name")]
    public string Name { get; set; }

    [Label("Monthly Salary")]
    public decimal Salary { get; set; }
}

// Reading the attributes
foreach (var prop in typeof(Employee).GetProperties())
{
    var attr = prop.GetCustomAttribute<LabelAttribute>();
    Console.WriteLine(prop.Name + " -> " + attr?.Text);
}
// Name -> Full Name
// Salary -> Monthly Salary`, lang: "csharp" },
        { note: "Values passed to an attribute must be fixed at compile time: literals, `typeof(...)` or enums. You cannot pass `DateTime.Now`.", kind: "warn" },
        { note: "💡 Say it like this: 'I create a class that inherits from Attribute, limit where it can go with AttributeUsage, apply it in square brackets, and read it at runtime with reflection using GetCustomAttribute.'", kind: "tip" }
      ]
    },

    {
      id: "iequatable",
      q: "What is the purpose of the IEquatable<T> interface?",
      tldr: "It gives a type a strongly typed `Equals(T other)` method. Comparisons become faster (no casting or boxing), and collections like List and Dictionary use it automatically.",
      tags: ["equality", "performance"],
      a: [
        { ul: [
          "The normal `Equals(object)` takes an `object`, so it needs a cast, and for structs it creates an extra copy on the heap (boxing).",
          "`IEquatable<T>.Equals(T)` takes the real type: no cast, no boxing.",
          "`List.Contains`, `Dictionary` and `HashSet` use it automatically if it exists.",
          "Always override `Equals(object)` and `GetHashCode()` too, so all comparisons agree."
        ] },
        { code: `public struct Point : IEquatable<Point>
{
    public int X { get; }
    public int Y { get; }
    public Point(int x, int y) { X = x; Y = y; }

    public bool Equals(Point other) => X == other.X && Y == other.Y;   // typed

    public override bool Equals(object obj) => obj is Point p && Equals(p);
    public override int GetHashCode() => HashCode.Combine(X, Y);
}

var points = new List<Point> { new Point(1, 2) };
Console.WriteLine(points.Contains(new Point(1, 2)));   // True, uses Equals(Point)`, lang: "csharp" },
        { note: "A `record` writes all of this for you automatically: `public record Point(int X, int Y);`", kind: "tip" },
        { note: "💡 Say it like this: 'IEquatable<T> adds a type-safe Equals that avoids casting and boxing. Collections use it automatically. I always keep Equals(object) and GetHashCode consistent with it.'", kind: "tip" }
      ]
    },

    {
      id: "deep-copy",
      q: "How do you create a deep copy of an object in C#?",
      tldr: "C# has no built-in deep copy. The usual ways are: write a copy method yourself, or serialize to JSON and back. Writing the copy yourself is clearest and fastest.",
      tags: ["cloning", "serialization"],
      a: [
        { p: "**Shallow copy**: the new object shares the inner objects with the original. **Deep copy**: the inner objects are copied too, so the two are fully separate." },
        { code: `public class Address { public string City { get; set; } }

public class Person
{
    public string Name { get; set; }
    public Address Home { get; set; }

    public Person ShallowCopy() => (Person)MemberwiseClone();

    public Person DeepCopy() => new Person
    {
        Name = Name,
        Home = new Address { City = Home.City }    // a NEW Address
    };
}

var p1 = new Person { Name = "Ann", Home = new Address { City = "Pune" } };

var shallow = p1.ShallowCopy();
shallow.Home.City = "Goa";
Console.WriteLine(p1.Home.City);    // Goa   (shared Address, original changed!)

var deep = p1.DeepCopy();
deep.Home.City = "Delhi";
Console.WriteLine(p1.Home.City);    // Goa   (original not affected)`, lang: "csharp" },
        { p: "**Quick generic option**: serialize to JSON and read it back. Works for most types, but slower:" },
        { code: `static T DeepCopy<T>(T source)
{
    string json = JsonSerializer.Serialize(source);
    return JsonSerializer.Deserialize<T>(json);
}`, lang: "csharp" },
        { note: "Never use `BinaryFormatter` for this. It is obsolete and unsafe.", kind: "warn" },
        { note: "💡 Say it like this: 'MemberwiseClone gives a shallow copy, where inner objects are shared. For a deep copy I write a copy method or copy constructor, or serialize and deserialize for a quick generic solution.'", kind: "tip" }
      ]
    },

    {
      id: "synchronizationcontext",
      q: "What is the purpose of the SynchronizationContext class?",
      tldr: "It decides WHERE the code after an `await` continues. In a desktop app, it brings you back to the UI thread so you can safely update the screen.",
      tags: ["async", "threading"],
      a: [
        { p: "In WinForms or WPF, **only the UI thread can change buttons and text boxes**. When an `await` finishes, the SynchronizationContext sends the rest of your method back to the UI thread for you." },
        { code: `private async void LoadButton_Click(object sender, EventArgs e)
{
    string data = await DownloadAsync();   // waits without freezing the screen
    resultLabel.Text = data;               // safe: we are back on the UI thread
}`, lang: "csharp" },
        { ul: [
          "Console apps and **ASP.NET Core have no SynchronizationContext**, so code after `await` can continue on any thread.",
          "`ConfigureAwait(false)` means \"I do not need to come back to the original thread\". Library code should use it.",
          "Classic **deadlock**: calling `.Result` on the UI thread. The UI thread waits for the task, but the task needs the UI thread to finish. Both wait forever."
        ] },
        { code: `// DEADLOCK in WinForms / WPF
private void Button_Click(object sender, EventArgs e)
{
    string data = DownloadAsync().Result;   // UI thread blocks here...
}
// ...but DownloadAsync needs the UI thread to finish after its await.

// Fix: use async/await all the way
private async void Button_Click2(object sender, EventArgs e)
{
    string data = await DownloadAsync();
}`, lang: "csharp" },
        { note: "💡 Say it like this: 'SynchronizationContext controls where await continues. In UI apps it returns to the UI thread, which is why blocking with .Result can deadlock. Library code uses ConfigureAwait(false) to avoid that.'", kind: "tip" }
      ]
    },

    {
      id: "memory-management",
      q: "Explain the concept of memory management in C#.",
      tldr: ".NET uses a stack for method calls and local values, and a heap for objects. The garbage collector cleans the heap automatically; files and connections are cleaned by you with IDisposable.",
      tags: ["memory", "gc"],
      seeAlso: ["csharp-basic/garbage-collection", "csharp-advanced/span-t"],
      a: [
        { table: { head: ["", "Stack", "Heap"], rows: [
          ["Stores", "Local variables, method parameters", "Objects created with `new`"],
          ["Cleaned", "Automatically when the method ends", "By the garbage collector"],
          ["Speed", "Very fast", "Fast to create, costs GC time later"]
        ] } },
        { code: `void Example()
{
    int count = 5;                  // the value 5 sits on the stack
    var user = new User();          // the User object is on the heap,
                                    // "user" (the reference) is on the stack
}   // method ends: stack cleaned now; the User object is cleaned later by the GC`, lang: "csharp" },
        { ul: [
          "**Generations**: new objects start in **Gen 0** and are checked often. Survivors move to **Gen 1**, then **Gen 2**, which is checked rarely. Most objects die young, so this is fast.",
          "**Large Object Heap**: objects over about 85 KB (big arrays) go to a separate area that is cleaned less often.",
          "**IDisposable**: for things that are not memory, like files, sockets and database connections.",
          "Most \"memory leaks\" in .NET are objects still **referenced by mistake**, like a static list that keeps growing or an event handler never removed."
        ] },
        { note: "💡 Say it like this: '.NET uses a stack for method data and a managed heap for objects. The generational GC frees unreachable heap objects automatically. For non-memory resources I use IDisposable and using.'", kind: "tip" }
      ]
    },

    {
      id: "circular-references-serialization",
      q: "How do you handle circular references in serialization?",
      tldr: "Either tell the serializer to ignore or track the loop, mark the back-reference with [JsonIgnore], or best of all, return a simple DTO without the loop.",
      tags: ["serialization", "json"],
      a: [
        { p: "**The problem**: an `Order` has `Items`, and each `Item` points back to its `Order`. The serializer goes Order, Item, Order, Item... forever and throws an error." },
        { code: `public class Order
{
    public int Id { get; set; }
    public List<Item> Items { get; set; }
}

public class Item
{
    public string Name { get; set; }
    public Order Order { get; set; }      // points back: this causes the loop
}`, lang: "csharp" },
        { p: "**Option 1: let the serializer skip the loop**" },
        { code: `var options = new JsonSerializerOptions
{
    ReferenceHandler = ReferenceHandler.IgnoreCycles   // writes null for the loop
};
string json = JsonSerializer.Serialize(order, options);`, lang: "csharp" },
        { p: "**Option 2: ignore the back-reference property**" },
        { code: `public class Item
{
    public string Name { get; set; }

    [JsonIgnore]                          // never serialized
    public Order Order { get; set; }
}`, lang: "csharp" },
        { p: "**Option 3 (best for APIs): send a DTO**, a simple class with only the data the client needs:" },
        { code: `public record OrderDto(int Id, List<string> ItemNames);

var dto = new OrderDto(order.Id, order.Items.Select(i => i.Name).ToList());`, lang: "csharp" },
        { note: "This happens a lot with Entity Framework entities. That is a big reason not to return EF entities directly from an API.", kind: "tip" },
        { note: "💡 Say it like this: 'I can configure the serializer with IgnoreCycles or Preserve, or mark the back-reference with JsonIgnore. For APIs I prefer DTOs, which avoid the loop and expose only what the client needs.'", kind: "tip" }
      ]
    },

    {
      id: "caching",
      q: "What are the different ways to implement caching in C#?",
      tldr: "Use IMemoryCache for a single server, a distributed cache like Redis for many servers, and Lazy<T> for a value built once. Always set an expiry time.",
      tags: ["performance", "caching"],
      a: [
        { p: "Caching means **keeping a copy of data you already fetched**, so the next request does not need to go to the database again." },
        { table: { head: ["Option", "Use when"], rows: [
          ["`IMemoryCache`", "One server. Data is stored in that app's memory."],
          ["`IDistributedCache` (Redis)", "Many servers that must share the same cache."],
          ["`Lazy<T>`", "An expensive value you build only once."],
          ["Response caching", "The whole HTTP response is the same for many users."]
        ] } },
        { code: `public class ProductService
{
    private readonly IMemoryCache _cache;
    private readonly IProductRepository _repo;

    public ProductService(IMemoryCache cache, IProductRepository repo)
    {
        _cache = cache;
        _repo = repo;
    }

    public Product GetProduct(int id)
    {
        return _cache.GetOrCreate("product-" + id, entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
            return _repo.Load(id);        // only runs when not in the cache
        });
    }
}`, lang: "csharp" },
        { ul: [
          "**Absolute expiry**: removed after a fixed time. **Sliding expiry**: removed if not used for a while.",
          "When the data changes, remove the old cache entry so users do not see stale data.",
          "Never store one user's private data under a key shared by all users."
        ] },
        { note: "💡 Say it like this: 'For a single server I use IMemoryCache, for multiple servers a distributed cache like Redis. I always set an expiration and invalidate entries when the data changes.'", kind: "tip" }
      ]
    },

    {
      id: "unsafe-code",
      q: "How do you work with unsafe code in C#?",
      tldr: "Mark code with the `unsafe` keyword, allow unsafe code in the project settings, and use `fixed` to stop the GC from moving an object while you use a pointer to it.",
      tags: ["interop", "performance"],
      seeAlso: ["csharp-advanced/raw-pointers"],
      a: [
        { p: "Unsafe code lets you use **pointers** like in C. It is called \"unsafe\" because C# no longer checks that you stay inside the memory you own." },
        { code: `<PropertyGroup>
  <AllowUnsafeBlocks>true</AllowUnsafeBlocks>
</PropertyGroup>`, lang: "xml", caption: "Step 1: allow it in the .csproj" },
        { code: `static unsafe int Sum(int[] numbers)
{
    int total = 0;
    fixed (int* p = numbers)          // "pin" the array so the GC cannot move it
    {
        for (int i = 0; i < numbers.Length; i++)
            total += p[i];            // read through the pointer
    }
    return total;
}

Console.WriteLine(Sum(new[] { 1, 2, 3 }));   // 6`, lang: "csharp", caption: "Step 2: write the unsafe code" },
        { ul: [
          "Used for: calling native C/C++ code, image processing, very fast low-level code.",
          "No bounds checks: you can read or write past the end of an array by mistake.",
          "Try `Span<T>` first. It gives most of the speed while staying safe."
        ] },
        { note: "💡 Say it like this: 'Unsafe code enables pointers. I enable AllowUnsafeBlocks, mark the code unsafe, and use fixed to pin objects. I only use it for interop or proven hot paths, and prefer Span<T> when possible.'", kind: "tip" }
      ]
    },

    {
      id: "taskcompletionsource",
      q: "What is the purpose of the TaskCompletionSource class?",
      tldr: "It gives you a Task that YOU decide when to finish. It is mostly used to turn old event- or callback-based code into code you can `await`.",
      tags: ["async", "interop"],
      a: [
        { p: "Think of a **restaurant buzzer**. You hand the customer a buzzer (the Task) right away. When the food is ready, you press the button (`SetResult`), and the customer's `await` wakes up." },
        { code: `// An old class that reports completion with an event
public class OldDownloader
{
    public event Action<string> Completed;
    public void Start() { /* ... later raises Completed("data") ... */ }
}

// Wrap it so callers can simply await it
public static Task<string> DownloadAsync(OldDownloader downloader)
{
    var tcs = new TaskCompletionSource<string>();

    downloader.Completed += data => tcs.SetResult(data);   // finish the task
    downloader.Start();

    return tcs.Task;              // caller gets this right away
}

string result = await DownloadAsync(new OldDownloader());`, lang: "csharp" },
        { ul: [
          "`SetResult` finishes with a value, `SetException` with an error, `SetCanceled` for cancel.",
          "Use the `TrySet...` versions if the task might already be finished.",
          "In real code, pass `TaskCreationOptions.RunContinuationsAsynchronously` to the constructor to avoid odd timing issues."
        ] },
        { note: "💡 Say it like this: 'TaskCompletionSource lets me create a Task and complete it manually. I use it to wrap event or callback APIs so they can be awaited.'", kind: "tip" }
      ]
    },

    {
      id: "conversion-operators",
      q: "How do you implement custom conversion operators in C#?",
      tldr: "Write `public static implicit operator` or `explicit operator` in your class. Use implicit when the conversion is always safe, explicit (a cast) when it can fail or lose data.",
      tags: ["operators", "types"],
      a: [
        { code: `public class Rupees
{
    public decimal Amount { get; }
    public Rupees(decimal amount) => Amount = amount;

    // Implicit: always safe, no cast needed
    public static implicit operator decimal(Rupees r) => r.Amount;

    // Explicit: needs a cast, because it might fail
    public static explicit operator Rupees(string text) => new Rupees(decimal.Parse(text));
}

var price = new Rupees(250);
decimal value = price;                 // implicit: just works
Rupees fromText = (Rupees)"99.50";     // explicit: cast required`, lang: "csharp" },
        { ul: [
          "It must be `public static`.",
          "**Implicit**: safe conversions that never fail or lose data, like `int` to `long`.",
          "**Explicit**: conversions that can fail or lose data, like `double` to `int`.",
          "Do not make an implicit conversion that can throw. The caller has no idea it might fail."
        ] },
        { note: "💡 Say it like this: 'I define public static implicit or explicit operator methods. Implicit is for safe conversions, explicit for ones that may fail or lose data, so the caller must write a cast.'", kind: "tip" }
      ]
    },

    {
      id: "caller-info-attributes",
      q: "Explain the purpose of the CallerFilePath and CallerLineNumber attributes.",
      tldr: "They make the compiler fill in the caller's file name, line number and method name for you. Great for logging, and free at runtime.",
      tags: ["diagnostics", "metadata"],
      a: [
        { ul: [
          "`[CallerMemberName]`: the name of the calling method.",
          "`[CallerFilePath]`: the source file of the caller.",
          "`[CallerLineNumber]`: the line number of the call.",
          "The parameters must be optional (have a default value). The compiler fills them in when you build."
        ] },
        { code: `static void Log(string message,
    [CallerMemberName] string method = "",
    [CallerFilePath] string file = "",
    [CallerLineNumber] int line = 0)
{
    Console.WriteLine(Path.GetFileName(file) + ":" + line + " " + method + " - " + message);
}

void SaveOrder()
{
    Log("Order saved");
}
// Output: OrderService.cs:12 SaveOrder - Order saved`, lang: "csharp" },
        { note: "💡 Say it like this: 'Caller info attributes let the compiler inject the caller's method name, file path and line number into optional parameters. I use them for logging without any runtime cost.'", kind: "tip" }
      ]
    },

    {
      id: "plugin-architecture",
      q: "How do you implement a plugin architecture in C#?",
      tldr: "Define an interface in a shared project, load plugin DLLs from a folder at runtime, find the classes that implement the interface, and create them.",
      tags: ["architecture", "reflection"],
      a: [
        { p: "Think of **browser extensions**: the browser defines the rules, and anyone can build an extension and drop it in without changing the browser." },
        { ol: [
          "Put a plugin **interface** in a small shared project.",
          "Each plugin is a separate DLL that implements that interface.",
          "At startup, the app loads every DLL from a `plugins` folder.",
          "It finds classes that implement the interface and creates them."
        ] },
        { code: `// Shared project
public interface IPlugin
{
    string Name { get; }
    void Run();
}

// Main app: load plugins
var plugins = new List<IPlugin>();

foreach (string file in Directory.GetFiles("plugins", "*.dll"))
{
    Assembly assembly = Assembly.LoadFrom(file);

    foreach (Type type in assembly.GetTypes())
    {
        if (typeof(IPlugin).IsAssignableFrom(type) && !type.IsAbstract)
            plugins.Add((IPlugin)Activator.CreateInstance(type));
    }
}

foreach (var plugin in plugins)
{
    Console.WriteLine("Running " + plugin.Name);
    plugin.Run();
}`, lang: "csharp" },
        { ul: [
          "In modern .NET, load each plugin in its own `AssemblyLoadContext`, so it can be unloaded and its DLL versions do not clash with yours.",
          "Plugins run inside your app, so only load DLLs you trust."
        ] },
        { note: "💡 Say it like this: 'I define a contract interface in a shared assembly, load plugin DLLs at runtime, use reflection to find types implementing the interface, and create them, ideally each in its own AssemblyLoadContext.'", kind: "tip" }
      ]
    },

    {
      id: "expression-trees",
      q: "What are expression trees and how are they used?",
      tldr: "An expression tree is code stored as data. Instead of running a lambda, you can read it piece by piece. That is how Entity Framework turns a C# lambda into SQL.",
      tags: ["metaprogramming", "linq"],
      a: [
        { p: "Think of a **recipe card vs a cooked dish**. A `Func` is the cooked dish: you can only eat it (run it). An `Expression` is the recipe card: you can read it, change it, or translate it into another language, like SQL." },
        { code: `Func<int, bool> func = x => x > 5;                  // runnable code
Expression<Func<int, bool>> expr = x => x > 5;      // data you can read

Console.WriteLine(func(10));         // True
Console.WriteLine(expr);             // x => (x > 5)
Console.WriteLine(expr.Body.NodeType);   // GreaterThan

Func<int, bool> compiled = expr.Compile();   // turn the data into code
Console.WriteLine(compiled(3));      // False`, lang: "csharp" },
        { ul: [
          "**Entity Framework** reads the tree for `Where(p => p.Age > 18)` and writes `WHERE Age > 18` in SQL.",
          "That is the difference between `IQueryable` (takes an `Expression`, can become SQL) and `IEnumerable` (takes a `Func`, runs in memory).",
          "You can also **build** trees at runtime for dynamic filters.",
          "Only one-line lambdas can become expression trees, not ones with `{ }`."
        ] },
        { note: "💡 Say it like this: 'An expression tree represents code as a data structure. LINQ providers like EF read it and translate it to SQL, and I can compile it into a delegate when I need to run it.'", kind: "tip" }
      ]
    },

    {
      id: "concurrentdictionary",
      q: "How do you use the ConcurrentDictionary class?",
      tldr: "ConcurrentDictionary is a dictionary that many threads can use at once, safely. Methods like GetOrAdd and AddOrUpdate do \"check and change\" in one safe step.",
      tags: ["threading", "collections"],
      a: [
        { p: "With a normal `Dictionary`, two threads writing at the same time can corrupt it. `ConcurrentDictionary` handles the locking for you." },
        { code: `var stock = new ConcurrentDictionary<string, int>();

stock.TryAdd("apple", 10);                         // add if missing

int pens = stock.GetOrAdd("pen", 5);               // get, or add 5 if missing

stock.AddOrUpdate("apple", 1, (key, old) => old + 1);   // add 1, or increase by 1
Console.WriteLine(stock["apple"]);                 // 11

stock.TryRemove("pen", out int removed);           // removed = 5

// Count words safely from many threads
var words = new[] { "a", "b", "a", "c", "a" };
var counts = new ConcurrentDictionary<string, int>();
Parallel.ForEach(words, w => counts.AddOrUpdate(w, 1, (_, n) => n + 1));
Console.WriteLine(counts["a"]);                    // 3`, lang: "csharp" },
        { ul: [
          "Use the **one-step methods** (`GetOrAdd`, `AddOrUpdate`, `TryUpdate`). Writing `if (!dict.ContainsKey(k)) dict.Add(k, v)` is two steps, and another thread can sneak in between.",
          "The function you pass to `GetOrAdd` may run more than once if two threads arrive together. Only one result is kept.",
          "If the data is loaded once and only read, a normal `Dictionary` is fine and faster."
        ] },
        { note: "💡 Say it like this: 'ConcurrentDictionary is a thread-safe dictionary with fine-grained locking. I use its atomic methods like GetOrAdd and AddOrUpdate instead of separate check-then-add steps.'", kind: "tip" }
      ]
    },

    {
      id: "lazy-t",
      q: "What is the Lazy<T> class and how is it used?",
      tldr: "Lazy<T> waits to create an object until the first time you use `.Value`. It is thread-safe by default, so the object is created only once.",
      tags: ["performance", "threading"],
      a: [
        { p: "Simple idea: **do not cook until someone orders**. If nobody asks for the value, it is never created, which saves time and memory." },
        { code: `var report = new Lazy<string>(() =>
{
    Console.WriteLine("Building report...");
    return "Report data";
});

Console.WriteLine(report.IsValueCreated);   // False
Console.WriteLine(report.Value);            // Building report...
                                            // Report data
Console.WriteLine(report.Value);            // Report data   (not built again)

// Easy thread-safe singleton
public sealed class Settings
{
    private static readonly Lazy<Settings> _instance = new(() => new Settings());
    public static Settings Instance => _instance.Value;
    private Settings() { }
}`, lang: "csharp" },
        { ul: [
          "Good for expensive objects that are often not needed.",
          "By default only one thread builds it; others wait for the result.",
          "If building throws an error, that same error is thrown every time afterwards (by default)."
        ] },
        { note: "💡 Say it like this: 'Lazy<T> defers creating an object until its Value is first used, and by default it is thread-safe, so it is created only once. It is a clean way to build a singleton.'", kind: "tip" }
      ]
    },

    {
      id: "custom-linq-provider",
      q: "How do you implement a custom LINQ provider?",
      tldr: "Implement IQueryable<T> and IQueryProvider, then walk the query's expression tree (usually with an ExpressionVisitor) and translate it into your target language, like SQL or an API call.",
      tags: ["linq", "metaprogramming"],
      seeAlso: ["csharp-advanced/expression-trees"],
      a: [
        { p: "This is what Entity Framework does: you write `Where(p => p.Age > 18)`, and the provider translates it into SQL." },
        { ol: [
          "**`IQueryable<T>`**: holds the query as an expression tree.",
          "**`IQueryProvider`**: `CreateQuery` builds up the query as you chain `Where`, `Select` and so on. `Execute` runs it.",
          "**`ExpressionVisitor`**: walks the tree and turns each part into your target language.",
          "Run the result against the real data source and return objects."
        ] },
        { code: `// The core idea: walk the tree and write text
public class SimpleTranslator : ExpressionVisitor
{
    private readonly StringBuilder _sql = new StringBuilder();

    public string Translate(Expression e)
    {
        Visit(e);
        return _sql.ToString();
    }

    protected override Expression VisitBinary(BinaryExpression node)
    {
        Visit(node.Left);
        _sql.Append(node.NodeType == ExpressionType.GreaterThan ? " > " : " = ");
        Visit(node.Right);
        return node;
    }

    protected override Expression VisitMember(MemberExpression node)
    {
        _sql.Append(node.Member.Name);          // property name -> column name
        return node;
    }

    protected override Expression VisitConstant(ConstantExpression node)
    {
        _sql.Append(node.Value);
        return node;
    }
}

Expression<Func<Person, bool>> filter = p => p.Age > 18;
Console.WriteLine(new SimpleTranslator().Translate(filter.Body));   // Age > 18`, lang: "csharp" },
        { note: "The hard part is deciding which LINQ methods you support and giving a clear error for the rest. EF Core does exactly that.", kind: "tip" },
        { note: "💡 Say it like this: 'I implement IQueryable and IQueryProvider, then use an ExpressionVisitor to translate the expression tree into the target query language and execute it. In most projects, though, a few extension methods are enough.'", kind: "tip" }
      ]
    },

    {
      id: "exception-best-practices",
      q: "What are the best practices for exception handling in C#?",
      tldr: "Catch only what you can handle, never hide errors, rethrow with `throw;`, keep the original error as the inner exception, and have one global handler for everything else.",
      tags: ["errors", "design"],
      seeAlso: ["csharp-basic/exception-handling"],
      a: [
        { ul: [
          "**Catch specific exceptions** you can actually handle, not just `Exception` everywhere.",
          "**Never use an empty `catch { }`**. It hides bugs.",
          "**Use `throw;` not `throw ex;`**. `throw ex;` loses the line where the error really started.",
          "**Wrap with context**: pass the original as the inner exception.",
          "**Do not use exceptions for normal flow**. Use `TryParse` style methods for expected failures.",
          "**Validate arguments early** with `ArgumentNullException.ThrowIfNull(x)`.",
          "**One global handler** (like ASP.NET Core middleware) logs unhandled errors and returns a friendly response."
        ] },
        { code: `try
{
    SaveOrder(order);
}
catch (SqlException ex) when (ex.Number == 1205)   // filter: only deadlocks
{
    RetrySave(order);
}
catch (SqlException ex)
{
    throw new OrderSaveException("Could not save order " + order.Id, ex);   // keep the cause
}
catch (Exception ex)
{
    _logger.LogError(ex, "Unexpected error");
    throw;                                           // keeps the original stack trace
}`, lang: "csharp" },
        { note: "💡 Say it like this: 'I catch only exceptions I can handle, never swallow them, rethrow with throw; to keep the stack trace, wrap with an inner exception for context, and rely on a global handler for the rest.'", kind: "tip" }
      ]
    },

    {
      id: "high-performance",
      q: "How do you handle high-performance scenarios in C#?",
      tldr: "Measure first. Then fix the algorithm, then cut memory allocations (Span, pooling, StringBuilder, structs). Only after that use parallel code or unsafe tricks.",
      tags: ["performance"],
      seeAlso: ["csharp-advanced/optimize-performance", "csharp-advanced/span-t"],
      a: [
        { ol: [
          "**Measure** with BenchmarkDotNet or a profiler. Never optimise on a guess.",
          "**Fix the algorithm**: a better approach beats any small tweak.",
          "**Allocate less**: in .NET, creating lots of short-lived objects means lots of GC work.",
          "**Then** consider parallel code, pooling or `unsafe`."
        ] },
        { table: { head: ["Technique", "What it saves"], rows: [
          ["`StringBuilder`", "Avoids creating a new string on every `+` in a loop"],
          ["`Span<T>`", "Slices strings and arrays without copying"],
          ["`ArrayPool<T>`", "Reuses big arrays instead of creating new ones"],
          ["Pre-sized `List<T>`", "Avoids resizing again and again"],
          ["`struct` for small values", "No heap allocation"],
          ["`Parallel.For`", "Uses all CPU cores for heavy calculations"]
        ] } },
        { code: `// Slow: creates a new string 10,000 times
string s = "";
for (int i = 0; i < 10000; i++) s += i;

// Fast: one buffer that grows
var sb = new StringBuilder();
for (int i = 0; i < 10000; i++) sb.Append(i);
string result = sb.ToString();

// Borrow an array instead of creating a new one each time
byte[] buffer = ArrayPool<byte>.Shared.Rent(4096);
try { /* use buffer */ }
finally { ArrayPool<byte>.Shared.Return(buffer); }`, lang: "csharp" },
        { note: "💡 Say it like this: 'I measure first with a profiler or BenchmarkDotNet, fix the algorithm, then reduce allocations with Span, pooling and StringBuilder, and only then look at parallelism.'", kind: "tip" }
      ]
    },

    {
      id: "whenall-vs-waitall",
      q: "What is the difference between await Task.WhenAll and Task.WaitAll?",
      tldr: "`await Task.WhenAll` waits for all tasks without blocking the thread. `Task.WaitAll` blocks the thread until they all finish.",
      tags: ["async", "threading"],
      a: [
        { p: "**WhenAll** is ordering three dishes and sitting down with a buzzer. **WaitAll** is standing at the counter doing nothing until all three are ready." },
        { table: { head: ["", "`await Task.WhenAll`", "`Task.WaitAll`"], rows: [
          ["Blocks the thread?", "No", "Yes"],
          ["Gives results", "Yes, as an array", "No"],
          ["Deadlock risk in UI apps", "No", "Yes"],
          ["Use in", "Async code (normal choice)", "Only in non-async code"]
        ] } },
        { code: `Task<int> t1 = GetPriceAsync("apple");
Task<int> t2 = GetPriceAsync("mango");
Task<int> t3 = GetPriceAsync("grape");

// Non-blocking: preferred
int[] prices = await Task.WhenAll(t1, t2, t3);
Console.WriteLine(prices.Sum());

// Blocking: the thread just sits and waits
Task.WaitAll(t1, t2, t3);`, lang: "csharp" },
        { note: "The same rule applies to `WhenAny` vs `WaitAny`, and `await task` vs `task.Result`. The `When`/`await` version never blocks.", kind: "tip" },
        { note: "💡 Say it like this: 'Task.WhenAll returns a task I can await, so the thread stays free and I get all results. Task.WaitAll blocks the current thread and can deadlock in UI apps.'", kind: "tip" }
      ]
    },

    {
      id: "thread-pool",
      q: "How do you create and manage a thread pool in C#?",
      tldr: "You do not create one. .NET already has a shared ThreadPool, and Task.Run and async code use it automatically. Your job is to use it well and not block its threads.",
      tags: ["threading"],
      a: [
        { p: "The thread pool is a **team of workers waiting for jobs**. Instead of hiring a new worker for every small job, you give the job to the team, and a free worker picks it up." },
        { code: `// Modern way: Task.Run uses the thread pool
await Task.Run(() => CalculateReport());

// Old, low-level way
ThreadPool.QueueUserWorkItem(_ => CalculateReport());

// Long-running work: use your own thread so you do not hold a pool worker forever
var worker = new Thread(ProcessQueue) { IsBackground = true };
worker.Start();`, lang: "csharp" },
        { ul: [
          "`Task.Run`, `Parallel.For`, timers and async code all use the pool.",
          "The pool adds new threads slowly on purpose. A sudden burst of blocked threads makes the app slow.",
          "**Do not block pool threads** with `.Result`, `.Wait()` or long sleeps. That causes **thread-pool starvation**: jobs pile up and nobody is free to run them.",
          "`ThreadPool.SetMinThreads` can raise the starting number of threads for bursty workloads."
        ] },
        { note: "💡 Say it like this: '.NET has a built-in shared thread pool that Task.Run and async use. I do not build my own; I avoid blocking its threads to prevent starvation, and use a dedicated thread only for long-running work.'", kind: "tip" }
      ]
    },

    {
      id: "reentrant-methods",
      q: "Explain the concept of re-entrant methods in C#.",
      tldr: "A re-entrant method can safely be called again while an earlier call to it is still running, for example through recursion, a callback, or another thread.",
      tags: ["threading", "design"],
      a: [
        { p: "Example: your method raises an event, and the event handler calls your method again **before the first call has finished**. If your method was halfway through updating data, the second call sees half-updated data." },
        { ul: [
          "A method that uses only its **parameters and local variables** is re-entrant automatically.",
          "Methods that change **shared fields** (static or instance) are the risky ones.",
          "`lock` lets the **same thread** enter again, so it does not stop this kind of re-entry.",
          "A simple fix: a \"busy\" flag that ignores calls while one is already running."
        ] },
        { code: `public class Cart
{
    private bool _updating;                     // busy flag
    public event Action Changed;

    public void UpdateTotal()
    {
        if (_updating) return;                  // already running: skip
        _updating = true;
        try
        {
            // ...recalculate total...
            Changed?.Invoke();                  // a handler might call UpdateTotal again
        }
        finally
        {
            _updating = false;
        }
    }
}`, lang: "csharp" },
        { note: "💡 Say it like this: 'A re-entrant method can be safely re-entered before a previous call finishes. Pure methods using only locals are re-entrant; methods changing shared state need guards. Re-entrant is not the same as thread-safe.'", kind: "tip" }
      ]
    },

    {
      id: "raw-pointers",
      q: "How do you work with raw pointers in C#?",
      tldr: "Inside `unsafe` code you can use pointers like in C: `int*` declares one, `&` gets an address, `*` reads or writes the value. Use `fixed` when pointing into an array or object.",
      tags: ["interop", "unsafe"],
      seeAlso: ["csharp-advanced/unsafe-code"],
      a: [
        { code: `unsafe
{
    int number = 10;
    int* p = &number;          // p holds the address of number
    *p = 20;                   // change the value through the pointer
    Console.WriteLine(number); // 20

    int[] arr = { 1, 2, 3 };
    fixed (int* first = arr)   // pin the array while we use the pointer
    {
        Console.WriteLine(*first);        // 1
        Console.WriteLine(*(first + 2));  // 3  (move 2 ints forward)
    }
}`, lang: "csharp" },
        { ul: [
          "`&x` = the address of x. `*p` = the value at that address.",
          "`p + 1` moves forward by one **item** (4 bytes for an `int`), not one byte.",
          "You can only point to simple types: numbers, `bool`, `char`, enums, and structs containing only those.",
          "There is **no bounds checking**, so a mistake can corrupt memory."
        ] },
        { note: "💡 Say it like this: 'In an unsafe context I can declare pointers, take addresses with &, and dereference with *. I pin managed objects with fixed. I only use this for interop or very hot code, and prefer Span<T>.'", kind: "tip" }
      ]
    },

    {
      id: "gc-collect-advanced",
      q: "What is the purpose of the GC.Collect method?",
      tldr: "It forces the garbage collector to run immediately. It is meant for tests and rare special cases. In normal app code it usually makes performance worse.",
      tags: ["memory", "gc"],
      seeAlso: ["csharp-intermediate/gc-collect", "csharp-advanced/memory-management"],
      a: [
        { code: `GC.Collect();                    // clean all generations now
GC.Collect(0);                   // clean only Gen 0 (new objects)

// "Clean everything, including objects waiting for their finalizer"
GC.Collect();
GC.WaitForPendingFinalizers();
GC.Collect();`, lang: "csharp" },
        { ul: [
          "**Why it hurts**: the GC already picks good moments. Forcing it pauses your threads and pushes short-lived objects into older generations, where they are more expensive to clean later.",
          "It does **not** close files or connections. Use `Dispose()`.",
          "**Fair uses**: memory tests and benchmarks that need a clean start, or once after freeing a really huge amount of data.",
          "It cannot fix a memory leak: a .NET leak is an object that is **still referenced**, and the GC never frees those."
        ] },
        { note: "💡 Say it like this: 'GC.Collect forces a collection. It is fine in tests, but in production it usually hurts performance. If memory grows, I find what is still holding references instead.'", kind: "tip" }
      ]
    },

    {
      id: "state-machine",
      q: "How do you implement a state machine in C#?",
      tldr: "Use an enum for the states and a switch (or a table) that lists which moves are allowed. For complex cases, use the State pattern or a library like Stateless.",
      tags: ["patterns", "design"],
      a: [
        { p: "A state machine is like an **order status**: it is always in one state, and only some moves are allowed. A Pending order can be Paid, but it cannot jump straight to Delivered." },
        { code: `public enum OrderStatus { Pending, Paid, Shipped, Delivered, Cancelled }

public class Order
{
    public OrderStatus Status { get; private set; } = OrderStatus.Pending;

    public void Pay()     => Move(OrderStatus.Pending, OrderStatus.Paid);
    public void Ship()    => Move(OrderStatus.Paid,    OrderStatus.Shipped);
    public void Deliver() => Move(OrderStatus.Shipped, OrderStatus.Delivered);

    public void Cancel()
    {
        if (Status == OrderStatus.Shipped || Status == OrderStatus.Delivered)
            throw new InvalidOperationException("Too late to cancel");
        Status = OrderStatus.Cancelled;
    }

    private void Move(OrderStatus from, OrderStatus to)
    {
        if (Status != from)
            throw new InvalidOperationException($"Cannot go from {Status} to {to}");
        Status = to;
    }
}

var order = new Order();
order.Pay();        // Pending -> Paid
order.Ship();       // Paid -> Shipped
// order.Pay();     // error: Cannot go from Shipped to Paid`, lang: "csharp" },
        { ul: [
          "**State pattern**: one class per state, when each state has a lot of its own behaviour.",
          "**Stateless library**: for complex rules, conditions and actions on entering or leaving a state.",
          "Save only the current state (the enum value) in the database.",
          "Fun fact: the compiler turns every `async` method and every `yield` method into a state machine."
        ] },
        { note: "💡 Say it like this: 'I model states with an enum and allow only valid transitions, throwing on invalid ones. For complex workflows I use the State pattern or the Stateless library.'", kind: "tip" }
      ]
    },

    {
      id: "span-t",
      q: "What is the Span<T> type and how is it used?",
      tldr: "Span<T> is a \"window\" over a piece of memory, like part of an array or string. You can read and slice it without copying anything.",
      tags: ["performance", "memory"],
      seeAlso: ["csharp-advanced/high-performance"],
      a: [
        { p: "Think of a **highlighter on a page**. `Substring` photocopies part of the page (new memory). `Span` just highlights the part you want on the original page (no copy)." },
        { code: `string date = "2026-12-01";

// Substring: creates a new string every time
int y1 = int.Parse(date.Substring(0, 4));   // new string "2026"

// Span: no new strings at all
ReadOnlySpan<char> span = date.AsSpan();
int year  = int.Parse(span.Slice(0, 4));    // 2026
int month = int.Parse(span.Slice(5, 2));    // 12
int day   = int.Parse(span.Slice(8, 2));    // 1

// A window on part of an array
int[] numbers = { 1, 2, 3, 4, 5 };
Span<int> middle = numbers.AsSpan(1, 3);    // 2, 3, 4
middle[0] = 99;
Console.WriteLine(numbers[1]);              // 99  (same memory, no copy)`, lang: "csharp" },
        { ul: [
          "Slicing is free: no copy, no new object.",
          "Works with arrays, strings and stack memory (`stackalloc`).",
          "**Limit**: it can only live on the stack. You cannot store it in a class field or use it across `await`. Use `Memory<T>` for those cases."
        ] },
        { note: "💡 Say it like this: 'Span<T> is a lightweight, stack-only view over contiguous memory. It lets me slice arrays and strings without allocating, which is great for parsing. For async or fields I use Memory<T>.'", kind: "tip" }
      ]
    },

    {
      id: "optimize-performance",
      q: "How do you optimize performance in C# applications?",
      tldr: "Profile first to find the real slow part. Usually it is the database or the algorithm. Then reduce allocations, add caching, and use async for I/O.",
      tags: ["performance"],
      seeAlso: ["csharp-advanced/high-performance"],
      a: [
        { ol: [
          "**Profile first.** Guessing is usually wrong.",
          "**Database**: fix N+1 queries, add indexes, fetch only the columns you need.",
          "**Algorithm**: for example, use a `Dictionary` lookup instead of searching a `List` inside a loop.",
          "**Allocations**: `StringBuilder`, `Span<T>`, reuse objects.",
          "**Caching**: keep results that are expensive and rarely change.",
          "**Async** for I/O, **parallel** for CPU-heavy work.",
          "**Measure again** after each change."
        ] },
        { code: `// Slow: searches the whole list for every order  (n x m)
foreach (var order in orders)
{
    var customer = customers.First(c => c.Id == order.CustomerId);
}

// Fast: build a lookup once, then each search is instant
var byId = customers.ToDictionary(c => c.Id);
foreach (var order in orders)
{
    var customer = byId[order.CustomerId];
}`, lang: "csharp" },
        { note: "Tools to mention: **BenchmarkDotNet** for small benchmarks, **Visual Studio Profiler** or **dotTrace** for CPU, **dotMemory** for memory, and EF Core logging to see the SQL.", kind: "tip" },
        { note: "💡 Say it like this: 'I profile first, fix the biggest bottleneck, usually database calls or algorithms, then reduce allocations, add caching and use async for I/O, measuring after each change.'", kind: "tip" }
      ]
    },

    {
      id: "asparallel-vs-parallel-foreach",
      q: "What is the difference between AsParallel and Parallel.ForEach?",
      tldr: "AsParallel (PLINQ) runs a LINQ query on many CPU cores and gives you back a result. Parallel.ForEach runs a loop on many cores to do something with each item.",
      tags: ["parallelism", "linq"],
      a: [
        { p: "Easy way to remember: **AsParallel = \"give me a result\"**. **Parallel.ForEach = \"do this for each item\"**." },
        { code: `int[] numbers = Enumerable.Range(1, 1000).ToArray();

// AsParallel: a query that returns data
var evenSquares = numbers
    .AsParallel()
    .Where(n => n % 2 == 0)
    .Select(n => n * n)
    .ToList();

// Parallel.ForEach: do some work for each item
string[] files = { "a.txt", "b.txt", "c.txt" };
Parallel.ForEach(files, file =>
{
    Console.WriteLine("Processing " + file);
});`, lang: "csharp" },
        { table: { head: ["", "`AsParallel()`", "`Parallel.ForEach`"], rows: [
          ["Shape", "A query that returns data", "A loop that does work"],
          ["Keeps order?", "No, unless you add `AsOrdered()`", "No"],
          ["Best for", "Filtering and transforming data", "Independent actions per item"]
        ] } },
        { note: "Both are for **CPU-heavy** work. For web or database calls, use `Task.WhenAll` or `Parallel.ForEachAsync`. For small loops, a normal loop is often faster.", kind: "warn" },
        { note: "💡 Say it like this: 'AsParallel is PLINQ, for running a query in parallel and getting results back. Parallel.ForEach is a parallel loop for doing work on each item. Both are for CPU-bound work.'", kind: "tip" }
      ]
    },

    {
      id: "aspect-oriented-programming",
      q: "How do you implement aspect-oriented programming in C#?",
      tldr: "AOP moves shared concerns like logging, caching and retries out of your business code. In C# you usually do it with the decorator pattern, middleware or filters, or a library that wraps your classes.",
      tags: ["architecture", "patterns"],
      a: [
        { p: "Some code is needed **everywhere**: logging, caching, security checks. These are called **cross-cutting concerns**. AOP keeps them in one place instead of copying them into every method." },
        { table: { head: ["Approach", "How it works"], rows: [
          ["**Decorator**", "A class that wraps another class with the same interface and adds behaviour"],
          ["**Middleware / filters**", "ASP.NET Core runs them before and after every request or action"],
          ["**Proxy libraries**", "Castle DynamicProxy creates a wrapper class at runtime"],
          ["**Code weaving**", "Tools like PostSharp or Fody insert code when you build"]
        ] } },
        { code: `public interface IOrderService
{
    void PlaceOrder(int id);
}

public class OrderService : IOrderService
{
    public void PlaceOrder(int id) => Console.WriteLine("Order " + id + " placed");
}

// Decorator: adds logging without touching OrderService
public class LoggingOrderService : IOrderService
{
    private readonly IOrderService _inner;
    public LoggingOrderService(IOrderService inner) => _inner = inner;

    public void PlaceOrder(int id)
    {
        Console.WriteLine("Start PlaceOrder");
        _inner.PlaceOrder(id);
        Console.WriteLine("End PlaceOrder");
    }
}

IOrderService service = new LoggingOrderService(new OrderService());
service.PlaceOrder(7);
// Start PlaceOrder
// Order 7 placed
// End PlaceOrder`, lang: "csharp" },
        { note: "💡 Say it like this: 'AOP separates cross-cutting concerns like logging and caching from business logic. In C# I usually use decorators with dependency injection or ASP.NET Core middleware and filters, rather than magic code weaving.'", kind: "tip" }
      ]
    },

    {
      id: "methodimpl-attribute",
      q: "What is the purpose of the MethodImpl attribute?",
      tldr: "It gives hints to the JIT compiler about how to treat a method. The common ones are AggressiveInlining (try to inline it) and NoInlining (never inline it).",
      tags: ["performance", "metadata"],
      a: [
        { p: "**Inlining** means the JIT copies a small method's code straight into the caller, so there is no method call at all. That is faster for tiny methods called very often." },
        { table: { head: ["Option", "What it does"], rows: [
          ["`AggressiveInlining`", "Strongly asks the JIT to inline the method"],
          ["`NoInlining`", "Never inline (useful for stack traces and benchmarks)"],
          ["`NoOptimization`", "Turn off optimisation, for debugging"],
          ["`Synchronized`", "Locks the whole method (avoid it; use `lock` instead)"]
        ] } },
        { code: `using System.Runtime.CompilerServices;

public static class MathHelper
{
    [MethodImpl(MethodImplOptions.AggressiveInlining)]
    public static int Square(int x) => x * x;     // tiny and called a lot

    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void LogError(string msg)        // keep it as a real call
    {
        Console.WriteLine(msg);
    }
}`, lang: "csharp" },
        { note: "Do not put `AggressiveInlining` everywhere. It only helps tiny, hot methods, and overusing it makes the code bigger and can slow it down.", kind: "warn" },
        { note: "💡 Say it like this: 'MethodImpl gives the JIT instructions about a method, most often AggressiveInlining for tiny hot methods or NoInlining to keep a real call. I measure before using it.'", kind: "tip" }
      ]
    },

    {
      id: "reflection-emit",
      q: "How do you use reflection emit to dynamically create types at runtime?",
      tldr: "System.Reflection.Emit lets you create a brand new class or method while the app is running, by writing low-level IL instructions. It is powerful but hard, so try expression trees first.",
      tags: ["metaprogramming", "reflection"],
      a: [
        { p: "Normally the compiler turns your C# into IL. With Reflection.Emit, **you write the IL yourself, at runtime**. Libraries like Moq and Castle use it to create mock and proxy classes on the fly." },
        { code: `// Build a method at runtime: int Add(int a, int b) => a + b
var method = new DynamicMethod("Add", typeof(int), new[] { typeof(int), typeof(int) });

ILGenerator il = method.GetILGenerator();
il.Emit(OpCodes.Ldarg_0);    // load a
il.Emit(OpCodes.Ldarg_1);    // load b
il.Emit(OpCodes.Add);        // add them
il.Emit(OpCodes.Ret);        // return the result

var add = (Func<int, int, int>)method.CreateDelegate(typeof(Func<int, int, int>));
Console.WriteLine(add(2, 3));   // 5`, lang: "csharp" },
        { ul: [
          "`DynamicMethod` creates one method. For a whole new class, use `AssemblyBuilder`, `ModuleBuilder` and `TypeBuilder`.",
          "One wrong instruction crashes at runtime with an unclear `InvalidProgramException`.",
          "It does **not work with Native AOT**, because there is no JIT to compile the new IL.",
          "Easier alternatives: **expression trees** (build and `Compile()` a lambda) or **source generators** (create code at build time)."
        ] },
        { note: "💡 Say it like this: 'Reflection.Emit lets me generate IL and create types or methods at runtime, which is how mocking and proxy libraries work. It is complex and not AOT-friendly, so I prefer expression trees or source generators.'", kind: "tip" }
      ]
    }

  ]
});
