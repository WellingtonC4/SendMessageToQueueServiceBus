require("dotenv").config();
const { ServiceBusClient } = require("@azure/service-bus");

const connectionString = process.env.SERVICEBUS_CONNECTION_STRING;
const queueName = process.env.QUEUE_NAME;

async function readDLQMessages() {
  const sbClient = new ServiceBusClient(connectionString);
  const receiver = sbClient.createReceiver(queueName, {
    subQueueType: "deadLetter"
  });

  try {
    console.log("📥 Lendo mensagens da DLQ...");

    const messages = await receiver.receiveMessages(10, { maxWaitTimeInMs: 10000 });

    if (messages.length === 0) {
      console.log("⚠️ Nenhuma mensagem na DLQ.");
    } else {
      for (const message of messages) {
        console.log("\n📦 Mensagem na DLQ:");
        console.log("   Body:", message.body);
        console.log("   Subject:", message.subject);
        console.log("   Reason:", message.deadLetterReason);
        console.log("   Description:", message.deadLetterErrorDescription);

        // ✅ Remove da DLQ após leitura
        await receiver.completeMessage(message);
        console.log("✅ Mensagem removida da DLQ.");
      }
    }
  } catch (err) {
    console.error("❌ Erro ao ler DLQ:", err);
  } finally {
    await receiver.close();
    await sbClient.close();
  }
}

readDLQMessages();