/* C# — Basic. 32 questions. See data/manifest.js for the authoring guide. */
QL.register({
  id: "csharp-basic",
  topic: "C#",
  level: "Basic",
  short: "C# Basic",
  accent: "violet",
  desc: "The C# basics every interview starts with: types, classes and OOP, properties, error handling and the everyday syntax you should be able to explain without thinking.",
  questions: [

    {
      id: "what-is-csharp",
      q: "What is C# and what are its main features?",
      tldr: "C# is an object-oriented programming language made by Microsoft. It runs on .NET, which takes care of memory for you.",
      tags: ["fundamentals"],
      a: [
        { p: "You write C# code, the compiler turns it into **IL** (a middle language), and .NET turns the IL into machine code when the app runs. Because .NET runs your code, it can clean up memory and catch many mistakes for you." },
        { ul: [
          "**Object-oriented**: you build your app from classes and objects.",
          "**Type-safe**: every variable has a type, so many mistakes are caught when you build, not when the app runs.",
          "**Automatic memory cleanup**: the garbage collector frees memory you no longer use.",
          "**Cross-platform**: runs on Windows, Linux and macOS.",
          "**Rich features**: LINQ for queries, `async`/`await` for waiting without freezing, generics, and a huge standard library."
        ] },
        { code: `Console.WriteLine("Hello, C#!");   // the smallest C# program (C# 9+)`, lang: "csharp" },
        { note: "💡 Say it like this: 'C# is a type-safe, object-oriented language from Microsoft. It runs on .NET, which gives me garbage collection, a big library, and cross-platform support.'", kind: "tip" }
      ]
    },

    {
      id: "access-modifiers",
      q: "Explain the difference between public, private, protected, and internal access modifiers.",
      tldr: "They decide who can use a class member: public means everyone, private means only this class, protected means this class and its child classes, internal means only this project.",
      tags: ["oop", "encapsulation"],
      a: [
        { table: { head: ["Modifier", "Who can use it"], rows: [
          ["`public`", "Everyone."],
          ["`private`", "Only the same class. This is the default for class members."],
          ["`protected`", "The same class and its child classes."],
          ["`internal`", "Only code in the same project. This is the default for classes."]
        ] } },
        { code: `public class BankAccount
{
    private decimal balance;          // only BankAccount can touch this
    protected string owner;           // BankAccount and its child classes
    internal int branchCode;          // anything in this project
    public decimal GetBalance()       // everyone
    {
        return balance;
    }
}`, lang: "csharp" },
        { p: "There are also two combined ones you may be asked about: `protected internal` (same project **or** a child class) and `private protected` (a child class **and** in the same project)." },
        { note: "💡 Say it like this: 'Access modifiers control visibility. Public is open to all, private is only inside the class, protected adds child classes, and internal means anywhere in the same project.'", kind: "tip" }
      ]
    },

    {
      id: "namespace",
      q: "What is a namespace in C# and why is it important?",
      tldr: "A namespace is like a folder for your classes. It groups related classes and stops two classes with the same name from clashing.",
      tags: ["organisation"],
      a: [
        { p: "Two people can both be called \"Ravi\", but \"Ravi from Delhi\" and \"Ravi from Mumbai\" are clearly different. A namespace is the \"from Delhi\" part for a class." },
        { ul: [
          "It groups related classes, for example `System.IO` has all the file classes.",
          "Two classes with the same name can live in different namespaces without a clash.",
          "Write `using` at the top of a file so you can use short class names."
        ] },
        { code: `namespace Shop.Billing
{
    public class Invoice { }
}

// In another file
using Shop.Billing;

var invoice = new Invoice();   // short name works because of "using"`, lang: "csharp" },
        { note: "💡 Say it like this: 'A namespace groups related classes, like a folder. It keeps big projects organised and avoids name clashes.'", kind: "tip" }
      ]
    },

    {
      id: "class-vs-object",
      q: "What is the difference between a class and an object in C#?",
      tldr: "A class is the blueprint. An object is a real thing built from that blueprint.",
      tags: ["oop"],
      a: [
        { p: "A **house plan** is the class. Each **house built from that plan** is an object. One plan, many houses, and each house has its own paint colour." },
        { ul: [
          "A **class** describes what data and actions something has. You write it once.",
          "An **object** is created with `new`. Each object has its own copy of the data.",
          "You can create as many objects from one class as you like."
        ] },
        { code: `public class Car                // class = blueprint
{
    public string Color;
}

Car car1 = new Car();           // object 1
car1.Color = "Red";

Car car2 = new Car();           // object 2
car2.Color = "Blue";

Console.WriteLine(car1.Color);  // Red  (each object has its own data)`, lang: "csharp" },
        { note: "💡 Say it like this: 'A class is a blueprint, an object is an instance of it. I write the class once and create many objects from it with new.'", kind: "tip" }
      ]
    },

    {
      id: "inheritance",
      q: "Explain the concept of inheritance in C#.",
      tldr: "Inheritance lets a child class reuse the code of a parent class and add its own. It is an \"is-a\" relationship: a Dog is an Animal.",
      tags: ["oop"],
      a: [
        { ul: [
          "The child class gets the parent's members for free and can add more.",
          "A class can have **only one parent class**, but it can implement **many interfaces**.",
          "Mark a parent method `virtual` so a child can change it with `override`.",
          "Use `base` to call the parent's version."
        ] },
        { code: `public class Animal
{
    public void Eat() => Console.WriteLine("Eating");
    public virtual void Speak() => Console.WriteLine("...");
}

public class Dog : Animal          // Dog inherits from Animal
{
    public override void Speak() => Console.WriteLine("Woof");
}

var dog = new Dog();
dog.Eat();     // Eating  (came from Animal)
dog.Speak();   // Woof    (Dog's own version)`, lang: "csharp" },
        { note: "💡 Say it like this: 'Inheritance lets a child class reuse a parent class's code. C# allows one parent class but many interfaces, and virtual plus override let the child change behaviour.'", kind: "tip" }
      ]
    },

    {
      id: "interface-vs-abstract-class",
      q: "What is an interface and how is it different from an abstract class?",
      tldr: "An interface is a contract that says what a class can do, and a class can have many. An abstract class is a half-built parent class with shared code, and a class can inherit only one.",
      tags: ["oop", "design"],
      a: [
        { p: "Easy way to remember: an interface says **\"can do\"** (a Bird *can fly*, a Plane *can fly*). An abstract class says **\"is a\"** (a Manager *is an* Employee)." },
        { table: { head: ["", "Interface", "Abstract class"], rows: [
          ["How many can a class use", "Many", "Only one"],
          ["Can hold fields (data)", "No", "Yes"],
          ["Can have constructors", "No", "Yes"],
          ["Can have method code", "Only default methods (C# 8+)", "Yes"],
          ["Use it for", "A shared ability across unrelated classes", "Shared code for closely related classes"]
        ] } },
        { code: `public interface IFlyable
{
    void Fly();                         // no code, just the promise
}

public abstract class Employee
{
    public string Name { get; set; }    // shared data
    public void Greet() => Console.WriteLine("Hi " + Name);   // shared code
    public abstract decimal GetSalary();                      // child must write this
}

public class Manager : Employee
{
    public override decimal GetSalary() => 90000;
}`, lang: "csharp" },
        { note: "💡 Say it like this: 'An interface is a contract with no state, and a class can implement many. An abstract class can hold shared code and fields, but a class can inherit only one.'", kind: "tip" }
      ]
    },

    {
      id: "value-vs-reference-types",
      q: "What are value types and reference types in C#?",
      tldr: "A value type holds the data itself, so copying it makes a separate copy. A reference type holds an address, so copying it means both variables point to the same object.",
      tags: ["memory", "fundamentals"],
      seeAlso: ["csharp-advanced/memory-management"],
      a: [
        { p: "A value type is like **giving someone a photocopy**: if they scribble on it, your paper is fine. A reference type is like **giving someone your house address**: if they paint the wall, your house changes." },
        { ul: [
          "**Value types**: `int`, `double`, `bool`, `char`, `decimal`, `struct`, `enum`.",
          "**Reference types**: `class`, `string`, arrays, interfaces, delegates.",
          "Value types default to `0` or `false`. Reference types default to `null`."
        ] },
        { code: `int a = 10;
int b = a;          // copy of the value
b = 20;
Console.WriteLine(a);   // 10  (a did not change)

class Box { public int Size; }

Box x = new Box { Size = 10 };
Box y = x;          // copy of the address, same object
y.Size = 20;
Console.WriteLine(x.Size);   // 20  (x changed too)`, lang: "csharp" },
        { note: "💡 Say it like this: 'Value types store the actual value, so a copy is independent. Reference types store a reference, so two variables can point to the same object.'", kind: "tip" }
      ]
    },

    {
      id: "using-statement",
      q: "What is the purpose of the using statement in C#?",
      tldr: "`using` has two jobs. At the top of a file it imports a namespace. Around an object it automatically calls Dispose() when you are done, even if an error happens.",
      tags: ["resources", "idisposable"],
      seeAlso: ["csharp-intermediate/using-idisposable"],
      a: [
        { ul: [
          "**Using directive**: `using System.IO;` at the top of a file lets you write short class names.",
          "**Using statement**: wraps something that must be closed, like a file or a database connection, and closes it automatically at the end.",
          "It closes the object **even if an exception is thrown** inside the block."
        ] },
        { code: `using System.IO;                          // 1. directive

using (var writer = new StreamWriter("log.txt"))   // 2. statement
{
    writer.WriteLine("Hello");
}   // writer is closed here automatically

// Shorter form (C# 8+): closed at the end of the method
using var reader = new StreamReader("log.txt");`, lang: "csharp" },
        { note: "💡 Say it like this: 'The using statement makes sure Dispose() is called at the end of the block, even on an error. The compiler turns it into a try/finally for me.'", kind: "tip" }
      ]
    },

    {
      id: "arrays",
      q: "How do you declare and initialize an array in C#?",
      tldr: "An array is a fixed-size list of items of the same type. You write `type[]`, the first item is at index 0, and `Length` gives the size.",
      tags: ["collections"],
      a: [
        { code: `int[] numbers = new int[3];          // 3 items, all 0
numbers[0] = 10;

int[] marks = { 90, 75, 60 };        // create and fill in one line
string[] names = { "Ann", "Bob" };

Console.WriteLine(marks[0]);         // 90
Console.WriteLine(marks.Length);     // 3

foreach (int m in marks)
    Console.WriteLine(m);`, lang: "csharp" },
        { ul: [
          "The size is **fixed** once created. Use `List<T>` if you need to add or remove items.",
          "Indexes start at **0**. Using a wrong index throws `IndexOutOfRangeException`.",
          "There are also 2D arrays, like a table: `int[,] grid = new int[3, 4];`."
        ] },
        { note: "💡 Say it like this: 'An array holds a fixed number of items of one type, accessed by a zero-based index. If I need it to grow, I use List<T> instead.'", kind: "tip" }
      ]
    },

    {
      id: "method-overloading",
      q: "Explain the concept of method overloading.",
      tldr: "Overloading means having many methods with the same name but different parameters. C# picks the right one based on what you pass in.",
      tags: ["oop", "polymorphism"],
      a: [
        { ul: [
          "The parameters must differ in **number**, **type** or **order**.",
          "Changing **only the return type is not allowed**.",
          "The compiler chooses the method when you build, so it is called **compile-time polymorphism**."
        ] },
        { code: `public class Calculator
{
    public int Add(int a, int b) => a + b;
    public int Add(int a, int b, int c) => a + b + c;      // different count
    public double Add(double a, double b) => a + b;        // different type
}

var calc = new Calculator();
calc.Add(1, 2);        // 3    -> first method
calc.Add(1, 2, 3);     // 6    -> second method
calc.Add(1.5, 2.5);    // 4.0  -> third method`, lang: "csharp" },
        { note: "💡 Say it like this: 'Overloading is the same method name with different parameters, chosen at compile time. Overriding is a child class replacing a parent's virtual method, chosen at runtime.'", kind: "tip" }
      ]
    },

    {
      id: "constructor",
      q: "What is a constructor and how is it used in C#?",
      tldr: "A constructor is a special method that runs when you create an object with `new`. It has the same name as the class, no return type, and sets the starting values.",
      tags: ["oop"],
      a: [
        { ul: [
          "Same name as the class, and **no return type** (not even `void`).",
          "If you write no constructor, C# gives you an empty one for free.",
          "You can have **many constructors** with different parameters (overloading).",
          "A **static constructor** runs only once, before the class is first used."
        ] },
        { code: `public class Student
{
    public string Name;
    public int Age;

    public Student()                       // no parameters
    {
        Name = "Unknown";
    }

    public Student(string name, int age)   // with parameters
    {
        Name = name;
        Age = age;
    }
}

var s1 = new Student();             // Name = "Unknown"
var s2 = new Student("Asha", 21);   // Name = "Asha", Age = 21`, lang: "csharp" },
        { note: "Once you write any constructor yourself, the free empty one is gone. So `new Student()` only works if you also wrote an empty constructor.", kind: "warn" },
        { note: "💡 Say it like this: 'A constructor sets up a new object. It has the class name, no return type, and can be overloaded. A static constructor runs once per class.'", kind: "tip" }
      ]
    },

    {
      id: "equality-operators",
      q: "What is the difference between == and Equals() in C#?",
      tldr: "For numbers and strings, both compare the values. For normal objects, both check \"is it the same object?\" unless the class changes that. The difference shows up when the variable type is `object`.",
      tags: ["equality"],
      a: [
        { ul: [
          "**Value types** (`int`, `double`): both compare the values.",
          "**Strings**: both compare the text.",
          "**Classes**: both check if the two variables point to the **same object**, unless the class overrides them.",
          "`==` is decided by the variable's **declared type**. `Equals()` uses the **real type** of the object at runtime."
        ] },
        { code: `int x = 5, y = 5;
Console.WriteLine(x == y);           // True
Console.WriteLine(x.Equals(y));      // True

string s1 = "hi";
string s2 = new string(new[] { 'h', 'i' });   // a different object, same text
Console.WriteLine(s1 == s2);         // True  (compares text)

object o1 = s1, o2 = s2;
Console.WriteLine(o1 == o2);         // False (object == checks same object)
Console.WriteLine(o1.Equals(o2));    // True  (uses string's Equals)`, lang: "csharp" },
        { note: "If you override `Equals()` in your class, also override `GetHashCode()`. Otherwise `Dictionary` and `HashSet` will not find your objects correctly.", kind: "warn" },
        { note: "💡 Say it like this: '== is an operator picked by the declared type, Equals() is a virtual method that uses the real type. For strings both compare text; for plain objects both check if it is the same object.'", kind: "tip" }
      ]
    },

    {
      id: "static-keyword",
      q: "Explain the purpose of the static keyword.",
      tldr: "`static` means the member belongs to the class itself, not to any object. There is only one copy, and you use it with the class name.",
      tags: ["fundamentals"],
      a: [
        { ul: [
          "**Static field**: one shared copy for all objects.",
          "**Static method**: called on the class, like `Math.Max(3, 7)`. No object needed.",
          "**Static class**: cannot be created with `new` and holds only static members, like `Math` or `Console`.",
          "A static method cannot use normal (non-static) fields of the class."
        ] },
        { code: `public class Counter
{
    public static int Total = 0;    // shared by everyone
    public int Mine = 0;            // each object has its own

    public void Click()
    {
        Total++;
        Mine++;
    }
}

var a = new Counter();
var b = new Counter();
a.Click();
b.Click();

Console.WriteLine(Counter.Total);   // 2  (shared)
Console.WriteLine(a.Mine);          // 1  (only a's clicks)`, lang: "csharp" },
        { note: "💡 Say it like this: 'Static members belong to the class, not to an object, so there is one shared copy. I call them through the class name, like Math.Max.'", kind: "tip" }
      ]
    },

    {
      id: "delegate",
      q: "What is a delegate in C#?",
      tldr: "A delegate is a variable that holds a method. You can pass it around and call the method later.",
      tags: ["delegates", "functional"],
      seeAlso: ["csharp-intermediate/delegates-and-events", "csharp-intermediate/func-and-action"],
      a: [
        { p: "Think of a delegate as a **TV remote button**. The button does not care how the TV works. It just calls whatever it is connected to." },
        { ul: [
          "A delegate can hold any method that has the **same parameters and return type**.",
          "It can hold **more than one method**: `+=` adds, `-=` removes.",
          "Delegates are the base of **events** and **lambdas**.",
          "Today you mostly use the built-in ones: `Action` (returns nothing) and `Func` (returns a value)."
        ] },
        { code: `public delegate void Greet(string name);   // the "shape" of the method

static void SayHello(string name) => Console.WriteLine("Hello " + name);
static void SayBye(string name)   => Console.WriteLine("Bye " + name);

Greet greet = SayHello;
greet += SayBye;          // now holds two methods
greet("Ravi");            // Hello Ravi
                          // Bye Ravi

// Built-in delegates, used most of the time
Action<string> print = msg => Console.WriteLine(msg);
Func<int, int> square = x => x * x;
Console.WriteLine(square(4));   // 16`, lang: "csharp" },
        { note: "💡 Say it like this: 'A delegate is a type-safe reference to a method. It lets me pass a method as a value, and it is the foundation of events and lambdas.'", kind: "tip" }
      ]
    },

    {
      id: "exception-handling",
      q: "How does exception handling work in C#?",
      tldr: "Put risky code in `try`, handle errors in `catch`, and put cleanup code in `finally`, which always runs.",
      tags: ["errors"],
      seeAlso: ["csharp-advanced/exception-best-practices"],
      a: [
        { ul: [
          "`try`: the code that might fail.",
          "`catch`: runs only if an error happens. Catch the **most specific** error type first.",
          "`finally`: runs **always**, error or not. Good for cleanup.",
          "Use `throw;` to pass the error up again without losing where it started."
        ] },
        { code: `try
{
    int[] numbers = { 1, 2, 3 };
    Console.WriteLine(numbers[5]);       // error: no item at index 5
}
catch (IndexOutOfRangeException ex)
{
    Console.WriteLine("Bad index: " + ex.Message);
}
catch (Exception ex)                     // any other error
{
    Console.WriteLine("Something went wrong: " + ex.Message);
}
finally
{
    Console.WriteLine("Done");           // always runs
}`, lang: "csharp" },
        { note: "💡 Say it like this: 'I wrap risky code in try, catch the specific exceptions I can handle, and use finally for cleanup that must always run.'", kind: "tip" }
      ]
    },

    {
      id: "properties",
      q: "What are properties in C# and how do they work?",
      tldr: "A property looks like a field from outside, but it has a `get` and a `set` inside. This lets you control how a value is read and changed.",
      tags: ["oop", "encapsulation"],
      a: [
        { ul: [
          "**Auto-property**: `public string Name { get; set; }`. C# creates the hidden field for you.",
          "**Full property**: write `get` and `set` yourself to add checks.",
          "**Read-only**: `{ get; }` can only be set in the constructor.",
          "**Private set**: `{ get; private set; }` means everyone can read, only the class can change it."
        ] },
        { code: `public class Person
{
    public string Name { get; set; }        // auto-property

    private int age;
    public int Age                          // full property with a check
    {
        get { return age; }
        set
        {
            if (value < 0) throw new ArgumentException("Age cannot be negative");
            age = value;
        }
    }
}

var p = new Person();
p.Name = "Meena";
p.Age = 30;      // OK
p.Age = -5;      // throws an exception`, lang: "csharp" },
        { note: "💡 Say it like this: 'A property is a field with get and set methods behind it. It looks simple from outside but lets me add validation or make it read-only.'", kind: "tip" }
      ]
    },

    {
      id: "readonly-vs-const",
      q: "What is the difference between readonly and const in C#?",
      tldr: "`const` is fixed when you write the code and never changes. `readonly` is set once when the object is created (in the constructor) and cannot change after that.",
      tags: ["fundamentals", "immutability"],
      seeAlso: ["csharp-intermediate/const-vs-readonly"],
      a: [
        { table: { head: ["", "`const`", "`readonly`"] , rows: [
          ["Value known", "When you build", "When the app runs"],
          ["Where you set it", "Only where you declare it", "Where you declare it, or in the constructor"],
          ["Can each object have a different value?", "No", "Yes"],
          ["Allowed types", "Numbers, `string`, `bool`, `enum`", "Any type"]
        ] } },
        { code: `public class Circle
{
    public const double Pi = 3.14159;    // same forever, for everyone
    public readonly int Radius;          // set once per object

    public Circle(int radius)
    {
        Radius = radius;                 // allowed here
    }
}

var small = new Circle(2);
var big = new Circle(10);
// small.Radius = 5;   // error: readonly cannot be changed later`, lang: "csharp" },
        { note: "💡 Say it like this: 'const is a compile-time constant, the same everywhere. readonly is set at runtime, once, usually in the constructor, so each object can have its own value.'", kind: "tip" }
      ]
    },

    {
      id: "polymorphism",
      q: "Explain the concept of polymorphism in C#.",
      tldr: "Polymorphism means \"many forms\": the same method call does different things depending on the actual object.",
      tags: ["oop"],
      a: [
        { p: "You press **\"play\"** on a music app, a video app and a game. Same button, different result. That is polymorphism." },
        { ul: [
          "**Compile-time** polymorphism: method overloading. The compiler picks the method.",
          "**Runtime** polymorphism: `virtual` and `override`. The real object decides when the app runs.",
          "It lets you write one piece of code that works with many types."
        ] },
        { code: `public class Shape
{
    public virtual void Draw() => Console.WriteLine("Drawing a shape");
}

public class Circle : Shape
{
    public override void Draw() => Console.WriteLine("Drawing a circle");
}

public class Square : Shape
{
    public override void Draw() => Console.WriteLine("Drawing a square");
}

List<Shape> shapes = new() { new Circle(), new Square() };
foreach (Shape s in shapes)
    s.Draw();    // Drawing a circle
                 // Drawing a square`, lang: "csharp" },
        { note: "💡 Say it like this: 'Polymorphism lets one method call behave differently based on the object. Overloading is compile-time; virtual and override is runtime.'", kind: "tip" }
      ]
    },

    {
      id: "collections",
      q: "What is a collection in C#? Give examples.",
      tldr: "A collection is a class that holds a group of items, like a smarter array: it can grow, shrink and search. The common ones are List, Dictionary, HashSet, Queue and Stack.",
      tags: ["collections"],
      a: [
        { table: { head: ["Collection", "What it is good for"], rows: [
          ["`List<T>`", "A list that can grow. Your default choice."],
          ["`Dictionary<TKey, TValue>`", "Find a value quickly by a key, like a phone book."],
          ["`HashSet<T>`", "Keeps only unique items."],
          ["`Queue<T>`", "First in, first out, like a line at a ticket counter."],
          ["`Stack<T>`", "Last in, first out, like a pile of plates."]
        ] } },
        { code: `var names = new List<string> { "Ann", "Bob" };
names.Add("Cid");                          // grows automatically

var phoneBook = new Dictionary<string, string>();
phoneBook["Ann"] = "98765";
Console.WriteLine(phoneBook["Ann"]);       // 98765

var unique = new HashSet<int> { 1, 2, 2, 3 };
Console.WriteLine(unique.Count);           // 3  (duplicate 2 ignored)

var line = new Queue<string>();
line.Enqueue("first");
line.Enqueue("second");
Console.WriteLine(line.Dequeue());         // first`, lang: "csharp" },
        { note: "💡 Say it like this: 'Collections hold groups of objects. I use List for ordered items, Dictionary for key lookups, HashSet for unique items, and Queue or Stack for FIFO or LIFO.'", kind: "tip" }
      ]
    },

    {
      id: "linq-intro",
      q: "What is LINQ and why is it useful?",
      tldr: "LINQ lets you filter, sort and pick data with simple C# code, instead of writing loops. The same style works for lists, databases and XML.",
      tags: ["linq"],
      seeAlso: ["linq/what-is-linq", "linq/ienumerable-vs-iqueryable"],
      a: [
        { ul: [
          "Less code: one line instead of a loop with `if` statements.",
          "Errors are caught when you build, not when the app runs.",
          "Common methods: `Where` (filter), `Select` (pick), `OrderBy` (sort), `First`, `Count`, `Sum`.",
          "Two styles: **method syntax** (chained methods) and **query syntax** (looks like SQL). Both give the same result."
        ] },
        { code: `int[] numbers = { 5, 12, 8, 20, 3 };

// Without LINQ
var big1 = new List<int>();
foreach (var n in numbers)
    if (n > 6) big1.Add(n);

// With LINQ: method syntax
var big2 = numbers.Where(n => n > 6).OrderBy(n => n).ToList();
// 8, 12, 20

// With LINQ: query syntax (same result)
var big3 = (from n in numbers
            where n > 6
            orderby n
            select n).ToList();`, lang: "csharp" },
        { note: "💡 Say it like this: 'LINQ is a built-in query language in C#. It lets me filter, sort and transform any collection with short, readable, type-checked code.'", kind: "tip" }
      ]
    },

    {
      id: "sealed-basic",
      q: "Explain the purpose of the sealed keyword.",
      tldr: "`sealed` stops inheritance. A sealed class cannot be used as a parent class.",
      tags: ["oop"],
      seeAlso: ["csharp-intermediate/sealed-keyword"],
      a: [
        { ul: [
          "`sealed class`: no other class can inherit from it.",
          "`sealed override`: child classes further down cannot override that method again.",
          "Use it when a class was not designed to be extended, or to protect important logic.",
          "`string` is a well-known sealed class."
        ] },
        { code: `public sealed class Payment
{
    public void Process() { }
}

// public class FakePayment : Payment { }   // error: Payment is sealed`, lang: "csharp" },
        { note: "💡 Say it like this: 'sealed stops a class from being inherited, or stops a method from being overridden again. I use it when a class is not meant to be extended.'", kind: "tip" }
      ]
    },

    {
      id: "out-keyword",
      q: "What is the out keyword used for in C#?",
      tldr: "`out` lets a method send back an extra value through a parameter. The method must set it before it returns.",
      tags: ["parameters"],
      a: [
        { ul: [
          "The caller does **not** need to give it a value first.",
          "The method **must** set it before returning.",
          "It is useful when a method needs to return **more than one value**.",
          "The most famous example is `int.TryParse`."
        ] },
        { code: `string input = "123";

if (int.TryParse(input, out int number))
    Console.WriteLine(number + 1);    // 124
else
    Console.WriteLine("Not a number");

// Your own method with out
static void Divide(int a, int b, out int result, out int remainder)
{
    result = a / b;
    remainder = a % b;
}

Divide(10, 3, out int r, out int rem);   // r = 3, rem = 1`, lang: "csharp" },
        { table: { head: ["", "`ref`", "`out`"], rows: [
          ["Caller must set a value first", "Yes", "No"],
          ["Method must set a value", "No", "Yes"]
        ] } },
        { note: "💡 Say it like this: 'out passes a variable by reference so the method can return an extra value through it. The method must assign it, like int.TryParse does.'", kind: "tip" }
      ]
    },

    {
      id: "garbage-collection",
      q: "How does garbage collection work in C#?",
      tldr: "The garbage collector (GC) automatically frees the memory of objects your code can no longer reach. You do not have to delete objects yourself.",
      tags: ["memory", "gc"],
      seeAlso: ["csharp-advanced/memory-management"],
      a: [
        { p: "Think of a **cleaner in an office**. Every so often, they check which items are still in use. Anything nobody is using goes in the bin." },
        { ul: [
          "When no variable points to an object anymore, it becomes **garbage**.",
          "The GC runs automatically when memory is needed. You do not decide when.",
          "Objects are grouped into **generations** (0, 1, 2). New objects are checked often, old ones rarely, which keeps it fast.",
          "The GC frees only **memory**. Files and database connections must be closed by you, using `Dispose()` or `using`."
        ] },
        { code: `void MakeReport()
{
    var report = new StringBuilder();   // object created
    report.Append("Sales: 100");
}   // method ends: nothing points to "report" now, so the GC can free it later`, lang: "csharp" },
        { note: "💡 Say it like this: 'The GC automatically frees memory for objects that are no longer referenced. It uses generations to stay fast. It does not close files or connections, so I use IDisposable for those.'", kind: "tip" }
      ]
    },

    {
      id: "string-vs-string-alias",
      q: "What is the difference between String and string in C#?",
      tldr: "There is no difference. `string` is just the C# short name for `System.String`.",
      tags: ["strings", "fundamentals"],
      a: [
        { p: "It is the same as `int` being the short name for `System.Int32`. Both compile to exactly the same thing. Most teams write `string` for everything." },
        { code: `string a = "hello";
String b = "hello";
Console.WriteLine(a == b);                 // True: same type, same text

bool empty = string.IsNullOrEmpty(a);      // False`, lang: "csharp" },
        { note: "A common follow-up: strings **cannot be changed** (they are immutable). Every change creates a new string, so use `StringBuilder` when you join many strings in a loop.", kind: "tip" },
        { note: "💡 Say it like this: 'There is no difference. string is the C# alias for System.String, just like int is an alias for System.Int32.'", kind: "tip" }
      ]
    },

    {
      id: "indexers",
      q: "What are indexers in C#?",
      tldr: "An indexer lets you use square brackets on your own class, like `obj[0]`, the same way you use an array.",
      tags: ["oop"],
      a: [
        { ul: [
          "You write it like a property, but its name is `this` and it takes a parameter.",
          "The index can be any type: `int`, `string` and so on.",
          "This is how `list[0]` and `dictionary[\"key\"]` work."
        ] },
        { code: `public class Classroom
{
    private string[] students = { "Ann", "Bob", "Cid" };

    public string this[int index]          // the indexer
    {
        get { return students[index]; }
        set { students[index] = value; }
    }
}

var room = new Classroom();
Console.WriteLine(room[1]);   // Bob
room[1] = "Ben";
Console.WriteLine(room[1]);   // Ben`, lang: "csharp" },
        { note: "💡 Say it like this: 'An indexer lets objects of my class be accessed with square brackets, like an array. It is declared with this and a parameter.'", kind: "tip" }
      ]
    },

    {
      id: "async-await",
      q: "Explain the purpose of the async and await keywords.",
      tldr: "They let your program wait for slow work (web calls, files, database) without freezing. While waiting, the thread is free to do other things.",
      tags: ["async"],
      seeAlso: ["csharp-intermediate/async-await-purpose", "csharp-intermediate/task-vs-thread"],
      a: [
        { p: "Ordering food: **without await** you stand at the counter doing nothing until it is ready. **With await** you take a token, sit down, and come back when your number is called." },
        { ul: [
          "Add `async` to a method that uses `await`.",
          "`await` pauses the method until the work is done, but **does not block** the thread.",
          "An async method returns `Task` (no result) or `Task<T>` (with a result).",
          "Name async methods with `Async` at the end, like `GetDataAsync`."
        ] },
        { code: `public async Task<string> DownloadPageAsync(string url)
{
    using var client = new HttpClient();
    string html = await client.GetStringAsync(url);   // waits here, no freezing
    return html;
}

// Calling it
string page = await DownloadPageAsync("https://example.com");
Console.WriteLine(page.Length);`, lang: "csharp" },
        { note: "Avoid `.Result` or `.Wait()` on a task. They block the thread and can freeze the app. Use `await` all the way up.", kind: "warn" },
        { note: "💡 Say it like this: 'async and await let me wait for slow I/O without blocking the thread, so a UI stays responsive and a server can handle more requests.'", kind: "tip" }
      ]
    },

    {
      id: "null-coalescing",
      q: "What is a null coalescing operator (??) in C#?",
      tldr: "`a ?? b` means \"use a, but if a is null, use b\". It is a short way to give a default value.",
      tags: ["null-safety", "operators"],
      a: [
        { ul: [
          "`a ?? b` returns `a` if it is not null, otherwise `b`.",
          "`a ??= b` sets `a` to `b` only if `a` is null (C# 8+).",
          "You can chain it: `a ?? b ?? c`."
        ] },
        { code: `string name = null;
string display = name ?? "Guest";
Console.WriteLine(display);      // Guest

int? score = null;
int finalScore = score ?? 0;     // 0

List<string> items = null;
items ??= new List<string>();    // create only if null`, lang: "csharp" },
        { note: "💡 Say it like this: 'The ?? operator returns the left value if it is not null, otherwise the right value. It is a short way to provide a default.'", kind: "tip" }
      ]
    },

    {
      id: "null-conditional",
      q: "What is null conditional operator (?. and ?[]) in C#?",
      tldr: "`?.` means \"only continue if this is not null\". If it is null, you get null back instead of a crash.",
      tags: ["null-safety", "operators"],
      a: [
        { ul: [
          "`a?.Name` gives `null` if `a` is null, otherwise `a.Name`.",
          "`a?[0]` does the same for indexes.",
          "If any part of a chain is null, the whole result is null. No `NullReferenceException`.",
          "Often used with `??` to give a default."
        ] },
        { code: `Customer customer = null;

// Without ?. this line would crash
string city = customer?.Address?.City;
Console.WriteLine(city ?? "No city");   // No city

int count = customer?.Orders?.Count ?? 0;   // 0

string[] names = null;
string first = names?[0];                   // null, no crash`, lang: "csharp" },
        { note: "💡 Say it like this: 'The ?. operator safely accesses a member only if the object is not null, otherwise it returns null instead of throwing NullReferenceException.'", kind: "tip" }
      ]
    },

    {
      id: "custom-exception",
      q: "How do you create a custom exception in C#?",
      tldr: "Create a class that inherits from `Exception`, end its name with \"Exception\", and pass the message to the base class.",
      tags: ["errors"],
      a: [
        { ol: [
          "Inherit from `Exception`.",
          "End the name with `Exception`, like `InsufficientBalanceException`.",
          "Add constructors that pass the message (and the inner exception) to `base`."
        ] },
        { code: `public class InsufficientBalanceException : Exception
{
    public InsufficientBalanceException() { }

    public InsufficientBalanceException(string message)
        : base(message) { }

    public InsufficientBalanceException(string message, Exception inner)
        : base(message, inner) { }
}

// Throwing it
if (amount > balance)
    throw new InsufficientBalanceException("Not enough money in the account");

// Catching it
try { Withdraw(500); }
catch (InsufficientBalanceException ex)
{
    Console.WriteLine(ex.Message);
}`, lang: "csharp" },
        { note: "Only create your own exception if someone will catch it separately. Otherwise use a built-in one like `ArgumentException` or `InvalidOperationException`.", kind: "tip" },
        { note: "💡 Say it like this: 'I inherit from Exception, name it with an Exception suffix, and add the standard constructors, including one that takes an inner exception.'", kind: "tip" }
      ]
    },

    {
      id: "extension-methods",
      q: "What are extension methods in C#?",
      tldr: "Extension methods let you add new methods to an existing type, like `string`, without changing that type.",
      tags: ["functional"],
      seeAlso: ["csharp-intermediate/extension-methods"],
      a: [
        { ul: [
          "Write a **static method** inside a **static class**.",
          "Put **`this`** before the first parameter. That is the type you are extending.",
          "Then call it like a normal method on that type.",
          "All LINQ methods (`Where`, `Select`...) are extension methods."
        ] },
        { code: `public static class StringExtensions
{
    public static int WordCount(this string text)
    {
        return text.Split(' ').Length;
    }
}

string line = "C# is fun";
Console.WriteLine(line.WordCount());   // 3  (looks like a built-in method)`, lang: "csharp" },
        { note: "💡 Say it like this: 'An extension method is a static method with this on the first parameter. It lets me add methods to a type I cannot change, and call them like normal methods.'", kind: "tip" }
      ]
    },

    {
      id: "lambda-expression",
      q: "What is a lambda expression in C#?",
      tldr: "A lambda is a short method with no name, written with `=>`. For example `x => x * 2` takes x and returns x times 2.",
      tags: ["functional", "delegates"],
      a: [
        { p: "Read `x => x * 2` as **\"x goes to x times 2\"**. Left side: the input. Right side: the result." },
        { ul: [
          "Used a lot with LINQ: `Where(x => x > 5)`.",
          "Stored in `Func` (returns a value) or `Action` (returns nothing).",
          "Use curly braces when you need more than one line.",
          "A lambda can use variables from outside it."
        ] },
        { code: `Func<int, int> square = x => x * x;
Console.WriteLine(square(5));            // 25

Func<int, int, int> add = (a, b) => a + b;
Console.WriteLine(add(2, 3));            // 5

Action<string> greet = name =>
{
    string msg = "Hello " + name;
    Console.WriteLine(msg);
};
greet("Ravi");                           // Hello Ravi

int[] nums = { 1, 2, 3, 4, 5 };
var even = nums.Where(n => n % 2 == 0);  // 2, 4`, lang: "csharp" },
        { note: "💡 Say it like this: 'A lambda is an anonymous function written with the => arrow. I use it mostly with LINQ and to pass small pieces of logic as Func or Action.'", kind: "tip" }
      ]
    },

    {
      id: "constructor-execution-order",
      q: "What is constructor order of execution of static and non-static?",
      tldr: "The static constructor runs first, only once. Then, for each new object, the parent constructor runs before the child constructor.",
      tags: ["oop", "initialisation"],
      a: [
        { ol: [
          "**Static constructor**: runs once, the first time the class is used.",
          "**Instance constructor**: runs every time you call `new`.",
          "With inheritance: the **parent** constructor runs **before** the **child** constructor. A child needs its parent to be ready first."
        ] },
        { code: `public class Parent
{
    static Parent() => Console.WriteLine("Parent static");
    public Parent()  => Console.WriteLine("Parent constructor");
}

public class Child : Parent
{
    static Child() => Console.WriteLine("Child static");
    public Child()  => Console.WriteLine("Child constructor");
}

new Child();
// Child static
// Parent static
// Parent constructor
// Child constructor

new Child();
// Parent constructor     (static ones do not run again)
// Child constructor`, lang: "csharp" },
        { p: "Why does Child's static constructor run before Parent's? Because `new Child()` touches the Child class first. Its static constructor runs, then the Child constructor calls the Parent constructor, which touches Parent for the first time." },
        { note: "💡 Say it like this: 'Static constructors run once, before first use. For instances, the base class constructor always runs before the derived class constructor.'", kind: "tip" }
      ]
    }

  ]
});
