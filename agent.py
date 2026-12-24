
import wikipedia


def greet_user():
    return "Hello! How can I help you?"


def calculate_sum(a, b):
    return a + b


def search_wikipedia(topic):
    try:
        result = wikipedia.summary(topic, sentences=3)
        return result

    except wikipedia.exceptions.DisambiguationError as e:
        return "Multiple results found. Please be more specific."

    except wikipedia.exceptions.PageError:
        return "Sorry, no Wikipedia page found."

    except Exception as e:
        return f"Search error: {e}"


def run_agent(command):

    command = command.lower()

    if command == "hello":
        return greet_user()

    elif command == "calculate":
        a = int(input("First number: "))
        b = int(input("Second number: "))
        return f"Sum: {calculate_sum(a, b)}"

    elif command == "wiki":
        topic = input("What topic should I search? ")
        return search_wikipedia(topic)

    elif command == "help":
        return "Commands: hello, calculate, wiki, help, exit"

    elif command == "exit":
        return "Goodbye!"

    else:
        return "Unknown command. Type help."


while True:

    command = input("\nYou: ")

    response = run_agent(command)

    print("\nAgent:", response)

    if command.lower() == "exit":
        break
