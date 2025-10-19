require("dotenv").config();
const { ServiceBusClient } = require("@azure/service-bus");

const connectionString = process.env.SERVICEBUS_CONNECTION_STRING;
const queueName = process.env.QUEUE_NAME;

async function receiveMessageWithDeadLetter() {
  const sbClient = new ServiceBusClient(connectionString);
  const receiver = sbClient.createReceiver(queueName);

  try {
    console.log("🔄 Tentando receber mensagem...");

    const messages = await receiver.receiveMessages(1, { maxWaitTimeInMs: 5000 });

    if (messages.length === 0) {
      console.log("⚠️ Nenhuma mensagem na fila.");
    } else {
      for (const message of messages) {
        console.log("\n📩 Mensagem recebida:");
        console.log("   Body:", message.body);
        console.log("   Delivery Count:", message.deliveryCount);

        // ❌ Simula erro e envia para DLQ
        console.log("❌ Erro ao processar! Enviando para DLQ...");
        await receiver.deadLetterMessage(message, {
          deadLetterReason: "Erro de processamento",
          deadLetterErrorDescription: "Simulação de falha para testes"
        });
      }
    }
  } catch (err) {
    console.error("❌ Erro:", err);
  } finally {
    await receiver.close();
    await sbClient.close();
    console.log("🔒 Conexão fechada.");
  }
}

receiveMessageWithDeadLetter();